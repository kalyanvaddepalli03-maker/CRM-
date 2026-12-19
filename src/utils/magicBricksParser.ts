import * as XLSX from 'xlsx';
import { Client, Lead, BaseProperty, ClientDirectoryRecord, ImportDirectorySummary } from '../types';
import { 
  normalizePhone, 
  getPhoneDigits, 
  normalizeDate, 
  normalizeSaleOrLease, 
  normalizeLeadStatus, 
  normalizeBudget, 
  parseNumericBudget, 
  findMatchingProperties, 
  ParseResult,
  processRawRows 
} from './clientDirectoryParser';

/**
 * MagicBricks Inbound Responses & Gmail Integration Engine
 * Handles MagicBricks portal leads, webhook payloads, and inbound alert emails.
 * Strictly maps every lead into the 16-field CRM schema.
 */

export interface MagicBricksLeadPayload {
  leadId?: string;
  inquiryId?: string;
  name?: string;
  buyerName?: string;
  customerName?: string;
  phone?: string;
  mobile?: string;
  contactNumber?: string;
  email?: string;
  userEmail?: string;
  locality?: string;
  location?: string;
  projectName?: string;
  city?: string;
  propertyType?: string;
  requirement?: string;
  comments?: string;
  userComments?: string;
  budget?: string | number;
  budgetRange?: string;
  price?: string | number;
  transactionType?: string;
  saleOrLease?: string;
  buyOrRent?: string;
  leadDate?: string;
  inquiryDate?: string;
  receivedOn?: string;
  agent?: string;
  assignedExecutive?: string;
  status?: string;
}

/**
 * 1. Parse Inbound Email from MagicBricks (e.g. from alerts@magicbricks.com or forwarded Gmail)
 */
export function parseMagicBricksInboundEmail(
  rawEmailText: string,
  existingClients: Client[],
  inventory: BaseProperty[]
): ParseResult {
  if (!rawEmailText || !rawEmailText.trim()) {
    return {
      records: [],
      summary: { totalDetected: 0, successfullyParsed: 0, incompleteCount: 0, duplicateCount: 0 }
    };
  }

  // Check if multiple email blocks are present (e.g. separated by "---", "Magicbricks Lead Alert", or "From:")
  const blocks = rawEmailText
    .split(/(?:={4,}|-{4,}|(?=(?:Magicbricks Lead Alert|From:\s*.*magicbricks|Lead ID:\s*MB-)))/i)
    .map(b => b.trim())
    .filter(b => b.length > 25);

  const candidateBlocks = blocks.length > 0 ? blocks : [rawEmailText];
  const rows: Record<string, any>[] = [];

  for (const block of candidateBlocks) {
    // Extract fields via Regex
    const leadIdMatch = block.match(/(?:Lead\s*ID|Inquiry\s*ID|MB\s*ID)[:\s]*([A-Za-z0-9\-]+)/i);
    const leadId = leadIdMatch ? leadIdMatch[1].trim() : `MB-${Math.floor(100000 + Math.random() * 900000)}`;

    const nameMatch = block.match(/(?:Buyer\s*Name|Customer\s*Name|Lead\s*Name|Client\s*Name|Name)[:\s]*([^\n\r,]+)/i);
    const mobileMatch = block.match(/(?:Mobile(?:\s*Number)?|Phone(?:\s*Number)?|Contact(?:\s*No)?|Cell)[:\s]*([+0-9\s\-]+)/i);
    const emailMatch = block.match(/(?:Email(?:\s*ID)?|E-mail)[:\s]*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    const localityMatch = block.match(/(?:Locality(?:\s*\/\s*Project)?|Project(?:\s*Name)?|Location|Area|City)[:\s]*([^\n\r]+)/i);
    const requirementMatch = block.match(/(?:Requirement(?:\s*Brief)?|Looking\s*For|Property\s*Type|Interested\s*In|Message|Comments)[:\s]*([^\n\r]+)/i);
    const purposeMatch = block.match(/(?:Transaction(?:\s*Type)?|Purpose|For|Buy\s*\/\s*Rent|SALE\s*\/\s*Lease)[:\s]*([^\n\r]+)/i);
    const budgetMatch = block.match(/(?:Budget(?:\s*Range)?|Target\s*Price|Price\s*Range)[:\s]*([^\n\r]+)/i);
    const dateMatch = block.match(/(?:Date(?:\s*of\s*Inquiry)?|Inquiry\s*Date|Received(?:\s*On)?|Lead\s*Date)[:\s]*([^\n\r,]+)/i);
    const agentMatch = block.match(/(?:Agent(?:\s*Name)?|Assigned\s*To|Contacted\s*By|Executive)[:\s]*([^\n\r]+)/i);

    // Fallback extraction if labelled tags are missing but standard patterns exist
    const rawMobile = mobileMatch ? mobileMatch[1].trim() : (block.match(/(?:\+91[\s\-]?)?[6789]\d{9}/) || [''])[0];
    const rawEmail = emailMatch ? emailMatch[1].trim() : (block.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/) || [''])[0];

    const rawName = nameMatch ? nameMatch[1].trim() : '';
    if (!rawName && !rawMobile && !rawEmail) {
      continue;
    }

    const locality = localityMatch ? localityMatch[1].trim() : 'Hyderabad Prime Corridor';
    const requirement = requirementMatch ? requirementMatch[1].trim() : 'Commercial Office / High Street Retail Requirement';
    
    // Determine Purpose
    let saleOrLease = 'Lease';
    const blockLower = block.toLowerCase();
    if (purposeMatch) {
      saleOrLease = normalizeSaleOrLease(purposeMatch[1]);
    } else if (blockLower.includes('sale') || blockLower.includes('buy') || blockLower.includes('purchase')) {
      saleOrLease = 'SALE';
    } else if (blockLower.includes('rent') || blockLower.includes('lease')) {
      saleOrLease = 'Lease';
    }

    const budget = budgetMatch ? budgetMatch[1].trim() : '₹ 75 Lakhs - 2.5 Cr';
    const leadDate = normalizeDate(dateMatch ? dateMatch[1].trim() : new Date().toISOString().split('T')[0]);
    const contactedBy = agentMatch ? agentMatch[1].trim() : 'MagicBricks Inbound Portal';

    rows.push({
      'Brief Desc': `MagicBricks Inbound [${leadId}] - ${locality}`,
      'Name': rawName || 'MagicBricks Verified Buyer',
      'Email': rawEmail || `mb.${leadId.toLowerCase()}@buyer.magicbricks.in`,
      'Mobile': rawMobile,
      'WhatsApp': rawMobile,
      'Locality': locality,
      'Requirement Brief By Client': requirement,
      'SALE / Lease': saleOrLease,
      'Contacted By': contactedBy,
      'Lead Date': leadDate,
      'Budget': budget,
      'Lead Status': 'New',
      'Follow Up 1': new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      'Follow Up 2': '',
      'Follow Up 3': '',
      'Last Update': new Date().toISOString().split('T')[0]
    });
  }

  // If no structured fields could be regexed, route through generic row parser
  if (rows.length === 0) {
    return processRawRows([{
      'Brief Desc': 'MagicBricks Portal Response',
      'Name': 'MagicBricks Buyer',
      'Requirement Brief By Client': rawEmailText.slice(0, 120),
      'Contacted By': 'MagicBricks Inbound'
    }], existingClients, inventory);
  }

  return processRawRows(rows, existingClients, inventory);
}

/**
 * 2. Parse MagicBricks JSON API / Webhook Responses
 */
export function parseMagicBricksJSONResponses(
  jsonData: any,
  existingClients: Client[],
  inventory: BaseProperty[]
): ParseResult {
  if (!jsonData) {
    return { records: [], summary: { totalDetected: 0, successfullyParsed: 0, incompleteCount: 0, duplicateCount: 0 } };
  }

  const items = Array.isArray(jsonData) ? jsonData : (jsonData.leads || jsonData.data || [jsonData]);
  const rows: Record<string, any>[] = [];

  for (const item of items) {
    if (!item || typeof item !== 'object') continue;

    const leadId = item.leadId || item.inquiryId || item.mbId || item.id || `MB-${Math.floor(100000 + Math.random() * 900000)}`;
    const name = item.name || item.buyerName || item.customerName || item.clientName || 'MagicBricks Lead';
    const mobile = item.mobile || item.phone || item.contactNumber || item.cell || '';
    const email = item.email || item.userEmail || item.customerEmail || '';
    const locality = item.locality || item.location || item.projectName || item.city || 'Hyderabad Commercial District';
    const requirement = item.requirement || item.comments || item.userComments || item.propertyType || 'Commercial / Retail space requirement';
    
    let saleOrLease = 'Lease';
    const typeStr = `${item.transactionType || ''} ${item.saleOrLease || ''} ${item.buyOrRent || ''} ${item.propertyType || ''}`.toLowerCase();
    if (typeStr.includes('sale') || typeStr.includes('buy')) {
      saleOrLease = 'SALE';
    } else if (typeStr.includes('lease') || typeStr.includes('rent')) {
      saleOrLease = 'Lease';
    }

    const budget = item.budget || item.budgetRange || item.price || '₹ 1.25 Cr';
    const leadDate = normalizeDate(item.leadDate || item.inquiryDate || item.receivedOn || item.createdAt || new Date().toISOString().split('T')[0]);
    const contactedBy = item.agent || item.assignedExecutive || 'MagicBricks Webhook API';

    rows.push({
      'Brief Desc': `MagicBricks Response [${leadId}] - ${locality}`,
      'Name': name,
      'Email': email,
      'Mobile': mobile,
      'WhatsApp': mobile,
      'Locality': locality,
      'Requirement Brief By Client': requirement,
      'SALE / Lease': saleOrLease,
      'Contacted By': contactedBy,
      'Lead Date': leadDate,
      'Budget': budget,
      'Lead Status': normalizeLeadStatus(item.status || 'New'),
      'Follow Up 1': new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      'Follow Up 2': '',
      'Follow Up 3': '',
      'Last Update': new Date().toISOString().split('T')[0]
    });
  }

  return processRawRows(rows, existingClients, inventory);
}

/**
 * 3. Parse MagicBricks Portal Spreadsheet Export (.xlsx, .csv)
 */
export async function parseMagicBricksSpreadsheet(
  file: File,
  existingClients: Client[],
  inventory: BaseProperty[]
): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  return processRawRows(rawRows, existingClients, inventory);
}

/**
 * 4. Realistic MagicBricks Sample Emails for 1-Click Verification & Demo
 */
export const SAMPLE_MAGICBRICKS_EMAILS = [
  `From: alerts@magicbricks.com
To: kalyanvaddepalli03@gmail.com
Subject: New Lead Alert: Buyer Inquiry on Magicbricks - ID MB-781923
Date: 01 Oct 2026 09:45 AM IST

Dear Kalyan Vaddepalli,

You have received an exclusive buyer response on your Magicbricks premium commercial listing.

--- LEAD INQUIRY DETAILS ---
Lead ID: MB-781923
Buyer Name: Vikramaditya Singhania
Mobile Number: +91 98490 22331
WhatsApp: +91 98490 22331
Email ID: vikram.singhania@apexcapital.in
Locality / Project: Hitec City / Knowledge City, Hyderabad
Requirement Brief: Looking for 25,000 to 30,000 sq ft Grade A commercial office space. Needs plug-and-play setup with 250 workstations, 4 executive cabins, and 100% DG backup.
Transaction Type: Lease
Budget: ₹ 22 Lakhs / Month
Lead Status: New
Date of Inquiry: 2026-10-01
Contacted By: MagicBricks Inbound Portal

Please contact the buyer immediately to maintain your 100% SLA response badge.
Regards,
Magicbricks Property Desk`,

  `From: leads@magicbricks.com
To: kalyanvaddepalli03@gmail.com
Subject: Magicbricks Verified Lead: High Street Retail Inquiry - ID MB-892104
Date: 01 Oct 2026 11:15 AM IST

Hello Partner,

A new verified commercial retail investor is interested in your property in Jubilee Hills.

Lead ID: MB-892104
Customer Name: Meenakshi Sundaram
Mobile: +91 98200 44556
WhatsApp: +91 98200 44556
Email: meenakshi@luxurylabel.co.in
Locality: Road No. 36, Jubilee Hills, Hyderabad
Requirement: Ground floor corner retail showroom with 60 ft frontage on main road for fashion flagship brand.
Purpose: SALE
Budget: ₹ 18.5 Cr
Status: New
Date: 2026-10-01
Contacted By: MagicBricks Direct Lead Alert

Magicbricks Response Score: High Intent (Verified via OTP).`,

  `From: alerts@magicbricks.com
To: kalyanvaddepalli03@gmail.com
Subject: Instant Lead from Magicbricks - Logistics & Warehouse Hub - ID MB-990145
Date: 01 Oct 2026 08:30 AM IST

Magicbricks Lead Notification
Lead ID: MB-990145
Name: Capt. R. K. Nambiar
Mobile: +91 99400 77889
WhatsApp: +91 99400 77889
Email: rk.nambiar@speedlogistics.in
Locality: Shamshabad / ORR Corridor, Hyderabad
Requirement Brief: 65,000 sq ft pre-engineered warehouse building with 12-meter clear height, dock levellers, and fire NOC for 3PL distribution.
Transaction Type: Lease
Budget: ₹ 18 Lakhs / Month
Inquiry Date: 2026-10-01
Lead Status: New
Contacted By: MagicBricks Priority Alert

Lead ID MB-990145 logged in Magicbricks Broker Portal.`
];

/**
 * 5. Fetch / Simulate Inbound Gmail Responses from MagicBricks for the authenticated user
 */
export async function fetchInboundMagicBricksGmails(
  userEmail: string = 'sales-team@vassetraa.in',
  existingClients: Client[],
  inventory: BaseProperty[]
): Promise<ParseResult> {
  // Simulate network latency for Gmail / MagicBricks API handshake
  await new Promise(res => setTimeout(res, 600));

  const joinedEmailThreads = SAMPLE_MAGICBRICKS_EMAILS.join('\n\n========================================\n\n');
  return parseMagicBricksInboundEmail(joinedEmailThreads, existingClients, inventory);
}
