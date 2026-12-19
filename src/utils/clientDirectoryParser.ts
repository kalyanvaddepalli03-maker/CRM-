import * as XLSX from 'xlsx';
import { Client, Lead, BaseProperty, ClientDirectoryRecord, ImportDirectorySummary } from '../types';

// Clean and normalize phone numbers
export function normalizePhone(raw?: any): string {
  if (!raw) return '';
  const str = String(raw).trim();
  const digits = str.replace(/\D/g, '');
  if (!digits) return str;

  // Standardize 10-digit Indian numbers with +91
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return str;
}

// Clean digits only for duplicate comparison
export function getPhoneDigits(raw?: any): string {
  if (!raw) return '';
  return String(raw).replace(/\D/g, '');
}

// Standardize dates to YYYY-MM-DD (or DD/MM/YYYY)
export function normalizeDate(raw?: any): string {
  if (!raw) return new Date().toISOString().split('T')[0];

  // If already YYYY-MM-DD
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return raw.trim();
  }

  // Handle Excel serial date numbers (e.g., 45200)
  if (typeof raw === 'number' || (!isNaN(Number(raw)) && Number(raw) > 30000 && Number(raw) < 60000)) {
    try {
      const parsedDate = new Date((Number(raw) - 25569) * 86400 * 1000);
      if (!isNaN(parsedDate.getTime())) {
        return parsedDate.toISOString().split('T')[0];
      }
    } catch {
      // fallback
    }
  }

  // Handle DD/MM/YYYY or DD-MM-YYYY
  if (typeof raw === 'string') {
    const dmyMatch = raw.trim().match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
    if (dmyMatch) {
      const day = dmyMatch[1].padStart(2, '0');
      const month = dmyMatch[2].padStart(2, '0');
      const year = dmyMatch[3];
      return `${year}-${month}-${day}`;
    }
    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
    return raw.trim();
  }

  return new Date().toISOString().split('T')[0];
}

// Normalize SALE / Lease
export function normalizeSaleOrLease(raw?: any): string {
  if (!raw) return 'Lease';
  const str = String(raw).trim().toLowerCase();
  if (str.includes('sale') || str.includes('buy') || str.includes('purchase')) {
    return 'SALE';
  }
  if (str.includes('lease') || str.includes('rent')) {
    return 'Lease';
  }
  if (str.includes('both') || str.includes('all')) {
    return 'SALE / Lease';
  }
  return 'Lease';
}

// Normalize Lead Status strictly
export function normalizeLeadStatus(raw?: any): string {
  if (!raw) return 'New';
  const str = String(raw).trim().toLowerCase();
  if (str.includes('discuss') || str.includes('negotiat') || str.includes('meeting')) {
    return 'In Discussion';
  }
  if (str.includes('contact') || str.includes('call') || str.includes('visited')) {
    return 'Contacted';
  }
  if (str.includes('close') || str.includes('won') || str.includes('deal')) {
    return 'Closed';
  }
  if (str.includes('drop') || str.includes('lost') || str.includes('cancel')) {
    return 'Dropped';
  }
  return 'New';
}

// Normalize Budget value
export function normalizeBudget(raw?: any): string {
  if (!raw && raw !== 0) return '₹ 50 Lakhs - 1.5 Cr';
  if (typeof raw === 'number') {
    if (raw >= 10000000) {
      return `₹ ${(raw / 10000000).toFixed(2)} Cr`;
    }
    if (raw >= 100000) {
      return `₹ ${(raw / 100000).toFixed(2)} Lakhs`;
    }
    return `₹ ${raw.toLocaleString('en-IN')}`;
  }
  return String(raw).trim();
}

// Numeric value of budget for inventory matching
export function parseNumericBudget(raw?: any): number {
  if (typeof raw === 'number') return raw;
  if (!raw) return 0;
  const str = String(raw).toLowerCase().replace(/,/g, '');
  
  if (str.includes('cr')) {
    const match = str.match(/([\d\.]+)/);
    return match ? parseFloat(match[1]) * 10000000 : 0;
  }
  if (str.includes('lakh') || str.includes('lac')) {
    const match = str.match(/([\d\.]+)/);
    return match ? parseFloat(match[1]) * 100000 : 0;
  }
  const digits = str.replace(/[^\d\.]/g, '');
  return digits ? parseFloat(digits) : 0;
}

// Fuzzy header matcher for 16-field schema
interface HeaderKeyMapping {
  briefDesc: string[];
  name: string[];
  email: string[];
  mobile: string[];
  whatsApp: string[];
  locality: string[];
  requirementBrief: string[];
  saleOrLease: string[];
  contactedBy: string[];
  leadDate: string[];
  budget: string[];
  leadStatus: string[];
  followUp1: string[];
  followUp2: string[];
  followUp3: string[];
  lastUpdate: string[];
}

const FIELD_ALIASES: HeaderKeyMapping = {
  briefDesc: ['brief desc', 'brief description', 'description', 'desc', 'summary', 'profile brief', 'overview', 'client brief', 'remark', 'remarks', 'mb lead id', 'lead id', 'inquiry id', 'mb id', 'portal lead', 'magicbricks id', 'listing id'],
  name: ['name', 'client name', 'contact name', 'customer name', 'full name', 'lead name', 'person', 'stakeholder', 'buyer name', 'user name', 'caller name'],
  email: ['email', 'e-mail', 'email address', 'mail', 'contact email', 'email id', 'customer email', 'user email', 'mb email'],
  mobile: ['mobile', 'mobile number', 'phone', 'phone number', 'contact number', 'cell', 'telephone', 'mobile no', 'contact', 'customer mobile', 'mb mobile', 'contact no'],
  whatsApp: ['whatsapp', 'whatsapp number', 'whatsapp no', 'wa', 'whatsapp contact', 'wa number', 'wa no'],
  locality: ['locality', 'location', 'area', 'submarket', 'city', 'preferred location', 'neighborhood', 'address', 'place', 'project name', 'subcity', 'property locality', 'mb locality', 'project'],
  requirementBrief: ['requirement brief by client', 'requirement', 'client requirement', 'requirement brief', 'need', 'specification', 'specifications', 'brief', 'property required', 'user comments', 'mb requirement', 'interested in', 'comments'],
  saleOrLease: ['sale / lease', 'sale / lease', 'sale/lease', 'sale or lease', 'purpose', 'transaction type', 'deal type', 'buy/rent', 'type', 'intent', 'for', 'buy / rent', 'mb transaction'],
  contactedBy: ['contacted by', 'assigned to', 'executive', 'agent', 'contact person', 'handled by', 'caller', 'rep', 'assigned executive', 'lead source', 'source', 'portal'],
  leadDate: ['lead date', 'date', 'inquiry date', 'created date', 'date of lead', 'timestamp', 'created at', 'received on', 'mb date', 'generated on'],
  budget: ['budget', 'budget (inr)', 'max budget', 'price range', 'target budget', 'valuation', 'ticket size', 'investment', 'budget range', 'price'],
  leadStatus: ['lead status', 'status', 'stage', 'progress', 'lead state', 'crm stage', 'mb status'],
  followUp1: ['follow up 1', 'followup 1', 'next follow up', 'follow-up 1', 'first follow up', 'fup 1', 'next call'],
  followUp2: ['follow up 2', 'followup 2', 'follow-up 2', 'second follow up', 'fup 2'],
  followUp3: ['follow up 3', 'followup 3', 'follow-up 3', 'third follow up', 'fup 3'],
  lastUpdate: ['last update', 'last updated', 'updated at', 'modified date', 'last activity', 'update date']
};

function matchHeader(header: string): keyof HeaderKeyMapping | null {
  const clean = header.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim();
  for (const [key, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const alias of aliases) {
      if (clean === alias || clean.includes(alias)) {
        return key as keyof HeaderKeyMapping;
      }
    }
  }
  return null;
}

// Find matched properties from inventory based on Locality, Budget & Purpose
export function findMatchingProperties(
  record: { locality: string; budget: string | number; saleOrLease: string },
  inventory: BaseProperty[]
): BaseProperty[] {
  if (!inventory || inventory.length === 0) return [];
  const reqLocality = (record.locality || '').toLowerCase().trim();
  const reqPurpose = normalizeSaleOrLease(record.saleOrLease);
  const numBudget = parseNumericBudget(record.budget);

  return inventory.filter(prop => {
    // 1. Purpose check (Sale vs Lease)
    let purposeMatch = true;
    if (reqPurpose === 'SALE') {
      purposeMatch = prop.purpose === 'Sale';
    } else if (reqPurpose === 'Lease') {
      purposeMatch = prop.purpose === 'Lease' || prop.purpose === 'Rent';
    }

    // 2. Locality check
    let localityMatch = false;
    if (!reqLocality) {
      localityMatch = true;
    } else {
      const propText = `${prop.city} ${prop.address} ${prop.landmark || ''} ${prop.title}`.toLowerCase();
      const tokens = reqLocality.split(/[\s,]+/);
      localityMatch = tokens.some(token => token.length > 2 && propText.includes(token));
    }

    // 3. Budget tolerance check (within 35% if budget provided)
    let budgetMatch = true;
    if (numBudget > 0 && prop.price > 0) {
      const ratio = prop.price / numBudget;
      budgetMatch = ratio >= 0.4 && ratio <= 2.0;
    }

    return (localityMatch && purposeMatch) || (localityMatch && budgetMatch);
  });
}

export interface ParseResult {
  records: ClientDirectoryRecord[];
  summary: ImportDirectorySummary;
}

// Parse Spreadsheet Rows into exact 16-field format
export function processRawRows(
  rows: Record<string, any>[],
  existingClients: Client[],
  inventory: BaseProperty[]
): ParseResult {
  const existingPhones = new Set(
    existingClients.map(c => getPhoneDigits(c.phone)).filter(p => p.length >= 8)
  );
  const existingEmails = new Set(
    existingClients.map(c => (c.email || '').toLowerCase().trim()).filter(Boolean)
  );

  const seenInBatchPhones = new Set<string>();
  const seenInBatchEmails = new Set<string>();

  const records: ClientDirectoryRecord[] = [];
  let incompleteCount = 0;
  let duplicateCount = 0;

  rows.forEach((row, idx) => {
    // Detect column mapping from keys
    const mapped: Record<string, any> = {};
    Object.keys(row).forEach(colName => {
      const fieldKey = matchHeader(colName);
      if (fieldKey && row[colName] !== undefined && row[colName] !== null) {
        mapped[fieldKey] = row[colName];
      }
    });

    const name = String(mapped.name || row['Name'] || row['Client Name'] || row['Customer'] || `Client #${idx + 1}`).trim();
    const rawMobile = mapped.mobile || row['Mobile'] || row['Phone'] || row['Contact'] || '';
    const mobile = normalizePhone(rawMobile);
    const rawEmail = mapped.email || row['Email'] || row['E-mail'] || '';
    const email = String(rawEmail).trim().toLowerCase();

    // Skip empty ghost rows
    if (!name && !mobile && !email) {
      return;
    }

    const rawWhatsApp = mapped.whatsApp || row['WhatsApp'] || row['WA'] || mobile;
    const whatsApp = normalizePhone(rawWhatsApp);
    const locality = String(mapped.locality || row['Locality'] || row['Location'] || row['City'] || 'Hyderabad').trim();
    const briefDesc = String(mapped.briefDesc || row['Brief Desc'] || row['Description'] || `Inquiry for ${locality}`).trim();
    const requirementBrief = String(mapped.requirementBrief || row['Requirement Brief By Client'] || row['Requirement'] || 'Commercial / Retail space').trim();
    const saleOrLease = normalizeSaleOrLease(mapped.saleOrLease || row['SALE / Lease'] || row['Purpose']);
    const contactedBy = String(mapped.contactedBy || row['Contacted By'] || row['Assigned To'] || 'Direct Contact').trim();
    const leadDate = normalizeDate(mapped.leadDate || row['Lead Date'] || row['Date']);
    const budget = normalizeBudget(mapped.budget || row['Budget'] || row['Budget (INR)']);
    const leadStatus = normalizeLeadStatus(mapped.leadStatus || row['Lead Status'] || row['Status']);
    const followUp1 = mapped.followUp1 ? normalizeDate(mapped.followUp1) : '';
    const followUp2 = mapped.followUp2 ? normalizeDate(mapped.followUp2) : '';
    const followUp3 = mapped.followUp3 ? normalizeDate(mapped.followUp3) : '';
    const lastUpdate = normalizeDate(mapped.lastUpdate || row['Last Update'] || new Date());

    // Duplicate Detection
    const phoneDigits = getPhoneDigits(mobile);
    let isDuplicate = false;
    let duplicateReason = '';

    if (phoneDigits && phoneDigits.length >= 8) {
      if (existingPhones.has(phoneDigits)) {
        isDuplicate = true;
        duplicateReason = `Mobile number (${mobile}) already exists in CRM`;
      } else if (seenInBatchPhones.has(phoneDigits)) {
        isDuplicate = true;
        duplicateReason = `Duplicate mobile found within current file batch`;
      }
      seenInBatchPhones.add(phoneDigits);
    }

    if (email && email.includes('@')) {
      if (existingEmails.has(email)) {
        isDuplicate = true;
        duplicateReason = duplicateReason ? `${duplicateReason} & Email exists` : `Email (${email}) already registered`;
      } else if (seenInBatchEmails.has(email)) {
        isDuplicate = true;
        duplicateReason = duplicateReason ? `${duplicateReason} & duplicate email in file` : `Duplicate email found within current file`;
      }
      seenInBatchEmails.add(email);
    }

    if (isDuplicate) {
      duplicateCount++;
    }

    // Incomplete check (missing both phone and email or missing name)
    const isIncomplete = (!mobile && !email) || name === `Client #${idx + 1}`;
    if (isIncomplete) {
      incompleteCount++;
    }

    // Match with Inventory
    const matchedProps = findMatchingProperties(
      { locality, budget, saleOrLease },
      inventory
    );

    const record: ClientDirectoryRecord = {
      id: `lead-dir-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
      briefDesc,
      name,
      email,
      mobile,
      whatsApp,
      locality,
      requirementBrief,
      saleOrLease,
      contactedBy,
      leadDate,
      budget,
      leadStatus,
      followUp1,
      followUp2,
      followUp3,
      lastUpdate,
      isDuplicate,
      duplicateReason: isDuplicate ? duplicateReason : undefined,
      matchedPropertiesCount: matchedProps.length,
      matchedPropertyCodes: matchedProps.map(p => p.code).slice(0, 5)
    };

    records.push(record);
  });

  return {
    records,
    summary: {
      totalDetected: records.length,
      successfullyParsed: records.filter(r => !r.isDuplicate).length,
      incompleteCount,
      duplicateCount
    }
  };
}

// Parse Spreadsheet file (.xlsx, .xls)
export async function parseSpreadsheetDirectory(
  file: File,
  existingClients: Client[],
  inventory: BaseProperty[]
): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });
  return processRawRows(rows, existingClients, inventory);
}

// Parse CSV text (.csv)
export function parseCSVDirectory(
  csvText: string,
  existingClients: Client[],
  inventory: BaseProperty[]
): ParseResult {
  const workbook = XLSX.read(csvText, { type: 'string' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });
  return processRawRows(rows, existingClients, inventory);
}

// Lead Intake: Parse Unstructured Chat Logs, WhatsApp Messages, or Raw Notes into exact 16-field schema
export function parseUnstructuredNotes(
  text: string,
  existingClients: Client[],
  inventory: BaseProperty[]
): ParseResult {
  if (!text.trim()) {
    return {
      records: [],
      summary: { totalDetected: 0, successfullyParsed: 0, incompleteCount: 0, duplicateCount: 0 }
    };
  }

  // Split into chunks by double newline, bullet points, or contact blocks
  const blocks = text
    .split(/\n\s*\n|---+|====+|\d+[\)\.]\s*(?=[A-Z])/g)
    .map(b => b.trim())
    .filter(b => b.length > 15);

  const rawRows: Record<string, any>[] = [];

  blocks.forEach((block, idx) => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);

    // Extract Mobile / WhatsApp
    const phoneMatches = block.match(/(?:\+91[\s\-]?)?[6-9]\d{9}|\b\d{5}[\s\-]\d{5}\b/g) || [];
    const mobile = phoneMatches[0] || '';
    const whatsApp = phoneMatches[1] || phoneMatches[0] || '';

    // Extract Email
    const emailMatch = block.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0] : '';

    // Extract Name
    let name = '';
    const nameLine = lines.find(l => /^name\s*[:\-]/i.test(l) || /^client\s*[:\-]/i.test(l));
    if (nameLine) {
      name = nameLine.replace(/^.*[:\-]\s*/, '').trim();
    } else {
      // First line might be name if short
      if (lines[0] && lines[0].length < 35 && !lines[0].includes('@') && !/\d{5}/.test(lines[0])) {
        name = lines[0].replace(/^[\d\.\-\*\#\s]+/, '').trim();
      } else {
        name = `Lead Intake #${idx + 1}`;
      }
    }

    // Extract Locality
    let locality = 'Hyderabad';
    const locLine = lines.find(l => /location|locality|area|city/i.test(l));
    if (locLine) {
      locality = locLine.replace(/^.*[:\-]\s*/, '').trim();
    } else {
      const knownLocalities = ['Hitec City', 'Gachibowli', 'Madhapur', 'Banjara Hills', 'Jubilee Hills', 'Kondapur', 'Kokapet', 'Financial District'];
      const found = knownLocalities.find(k => block.toLowerCase().includes(k.toLowerCase()));
      if (found) locality = found;
    }

    // Extract SALE / Lease
    let saleOrLease = 'Lease';
    if (/sale|buy|purchase/i.test(block)) saleOrLease = 'SALE';
    else if (/lease|rent/i.test(block)) saleOrLease = 'Lease';

    // Extract Budget
    let budget = '₹ 50 Lakhs - 1.5 Cr';
    const budgetMatch = block.match(/budget\s*[:\-]?\s*([^\n,]+)/i) || block.match(/(?:₹|rs\.?|inr)\s*[\d\.]+\s*(?:cr|lakhs?|k)?/i);
    if (budgetMatch) {
      budget = budgetMatch[1] ? budgetMatch[1].trim() : budgetMatch[0].trim();
    }

    // Extract Requirement
    let requirementBrief = '';
    const reqLine = lines.find(l => /requirement|need|looking for|specs/i.test(l));
    if (reqLine) {
      requirementBrief = reqLine.replace(/^.*[:\-]\s*/, '').trim();
    } else {
      requirementBrief = block.slice(0, 100).replace(/\n/g, ' ').trim();
    }

    rawRows.push({
      'Brief Desc': `Chat Intake: ${requirementBrief.slice(0, 40)}`,
      'Name': name,
      'Email': email,
      'Mobile': mobile,
      'WhatsApp': whatsApp,
      'Locality': locality,
      'Requirement Brief By Client': requirementBrief || 'Commercial / Retail space inquiry',
      'SALE / Lease': saleOrLease,
      'Contacted By': 'Direct WhatsApp / Chat',
      'Lead Date': new Date().toISOString().split('T')[0],
      'Budget': budget,
      'Lead Status': 'New',
      'Follow Up 1': '',
      'Follow Up 2': '',
      'Follow Up 3': '',
      'Last Update': new Date().toISOString().split('T')[0]
    });
  });

  return processRawRows(rawRows, existingClients, inventory);
}

// Convert ClientDirectoryRecord into Client entity
export function convertRecordToClient(r: ClientDirectoryRecord): Client {
  const numBudget = parseNumericBudget(r.budget);
  const preferredType = r.requirementBrief.toLowerCase().includes('retail') ? 'Retail'
    : r.requirementBrief.toLowerCase().includes('warehouse') ? 'Warehouse'
    : r.requirementBrief.toLowerCase().includes('land') ? 'Land'
    : r.requirementBrief.toLowerCase().includes('residential') ? 'Residential'
    : 'Commercial';

  return {
    id: r.id.startsWith('cli-') ? r.id : `cli-${r.id}`,
    name: r.name,
    company: r.briefDesc ? r.briefDesc.slice(0, 40) : undefined,
    email: r.email || `contact.${r.name.toLowerCase().replace(/\s+/g, '')}@lead.vassetraa.in`,
    phone: r.mobile || r.whatsApp || '+91 90000 00000',
    type: r.saleOrLease === 'SALE' ? 'Buyer' : 'Tenant',
    city: r.locality || 'Hyderabad',
    budgetMin: numBudget > 0 ? Math.round(numBudget * 0.8) : 5000000,
    budgetMax: numBudget > 0 ? numBudget : 15000000,
    preferredTypes: [preferredType as any],
    status: 'Active',
    totalDealsCount: 0,
    totalVolume: 0,
    createdAt: r.leadDate || new Date().toISOString().split('T')[0],
    assignedExecutive: r.contactedBy || 'Sales Desk',
    notes: `${r.briefDesc} | ${r.requirementBrief} | Status: ${r.leadStatus}`
  };
}

// Convert ClientDirectoryRecord into Lead entity
export function convertRecordToLead(r: ClientDirectoryRecord): Lead {
  const numBudget = parseNumericBudget(r.budget);
  const preferredType = r.requirementBrief.toLowerCase().includes('retail') ? 'Retail'
    : r.requirementBrief.toLowerCase().includes('warehouse') ? 'Warehouse'
    : r.requirementBrief.toLowerCase().includes('land') ? 'Land'
    : r.requirementBrief.toLowerCase().includes('residential') ? 'Residential'
    : 'Commercial';

  return {
    id: `lead-${r.id}`,
    clientName: r.name,
    email: r.email || `${r.name.toLowerCase().replace(/\s+/g, '')}@lead.vassetraa.in`,
    phone: r.mobile || r.whatsApp || '+91 90000 00000',
    source: (r.contactedBy?.toLowerCase().includes('magicbrick') || r.briefDesc?.toLowerCase().includes('magicbrick')) ? 'MagicBricks' : 'Referral',
    requirement: `${r.requirementBrief} (${r.saleOrLease}) in ${r.locality}`,
    interestedType: preferredType as any,
    preferredLocation: r.locality,
    budget: numBudget || 10000000,
    pipelineValue: numBudget || 10000000,
    assignedExecutive: r.contactedBy || 'Sales Desk',
    assignedAgent: r.contactedBy || 'Sales Desk',
    priority: r.leadStatus === 'Closed' ? 'Low' : r.leadStatus === 'In Discussion' ? 'High' : 'Medium',
    followUpDate: r.followUp1 || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    lastContactedAt: r.lastUpdate || new Date().toISOString().split('T')[0],
    notes: `[16-Field Import] ${r.briefDesc}. Client WhatsApp: ${r.whatsApp}. Status: ${r.leadStatus}.`,
    stage: r.leadStatus === 'Closed' ? 'Closed Won' : r.leadStatus === 'In Discussion' ? 'Requirement Gathering' : 'New',
    status: r.leadStatus === 'Closed' ? 'Closed Won' : r.leadStatus === 'In Discussion' ? 'Requirement Gathering' : 'New',
    score: r.isDuplicate ? 30 : 85,
    createdAt: r.leadDate || new Date().toISOString().split('T')[0],
    // 16-Field Unified CRM Schema attributes
    briefDesc: r.briefDesc,
    whatsApp: r.whatsApp,
    locality: r.locality,
    requirementBrief: r.requirementBrief,
    saleOrLease: r.saleOrLease,
    contactedBy: r.contactedBy,
    leadDate: r.leadDate,
    leadStatus: r.leadStatus,
    followUp1: r.followUp1,
    followUp2: r.followUp2,
    followUp3: r.followUp3,
    lastUpdate: r.lastUpdate,
    isDuplicate: r.isDuplicate,
    duplicateReason: r.duplicateReason,
    matchedPropertiesCount: r.matchedPropertiesCount,
    matchedPropertyCodes: r.matchedPropertyCodes,
    isMagicBricks: r.contactedBy?.toLowerCase().includes('magicbrick') || r.briefDesc?.toLowerCase().includes('magicbrick')
  };
}

// Export clean structured data conforming strictly to 16 schema headers as Markdown Table
export function exportToMarkdownTable(records: ClientDirectoryRecord[]): string {
  const headers = [
    'Brief Desc',
    'Name',
    'Email',
    'Mobile',
    'WhatsApp',
    'Locality',
    'Requirement Brief By Client',
    'SALE / Lease',
    'Contacted By',
    'Lead Date',
    'Budget',
    'Lead Status',
    'Follow Up 1',
    'Follow Up 2',
    'Follow Up 3',
    'Last Update'
  ];

  const headerLine = `| ${headers.join(' | ')} |`;
  const dividerLine = `| ${headers.map(() => '---').join(' | ')} |`;

  const rows = records.map(r => {
    return `| ${[
      r.briefDesc.replace(/\|/g, '-'),
      r.name.replace(/\|/g, '-'),
      r.email,
      r.mobile,
      r.whatsApp,
      r.locality.replace(/\|/g, '-'),
      r.requirementBrief.replace(/\|/g, '-'),
      r.saleOrLease,
      r.contactedBy.replace(/\|/g, '-'),
      r.leadDate,
      r.budget,
      r.leadStatus,
      r.followUp1 || '',
      r.followUp2 || '',
      r.followUp3 || '',
      r.lastUpdate || ''
    ].join(' | ')} |`;
  });

  return [headerLine, dividerLine, ...rows].join('\n');
}

// Export clean structured data conforming strictly to 16 schema headers as JSON
export function exportTo16FieldJSON(records: ClientDirectoryRecord[]): string {
  const formatted = records.map(r => ({
    "Brief Desc": r.briefDesc,
    "Name": r.name,
    "Email": r.email,
    "Mobile": r.mobile,
    "WhatsApp": r.whatsApp,
    "Locality": r.locality,
    "Requirement Brief By Client": r.requirementBrief,
    "SALE / Lease": r.saleOrLease,
    "Contacted By": r.contactedBy,
    "Lead Date": r.leadDate,
    "Budget": r.budget,
    "Lead Status": r.leadStatus,
    "Follow Up 1": r.followUp1 || "",
    "Follow Up 2": r.followUp2 || "",
    "Follow Up 3": r.followUp3 || "",
    "Last Update": r.lastUpdate || ""
  }));
  return JSON.stringify(formatted, null, 2);
}

// Generate sample Excel template with 16 columns
export function download16FieldTemplate(format: 'xlsx' | 'csv' = 'xlsx') {
  const sampleData = [
    {
      "Brief Desc": "Grade A IT Park Requirement",
      "Name": "Vikram Malhotra",
      "Email": "vikram.malhotra@techcorp.in",
      "Mobile": "+91 98490 12345",
      "WhatsApp": "+91 98490 12345",
      "Locality": "Hitec City, Hyderabad",
      "Requirement Brief By Client": "35,000 sq.ft fully furnished commercial office space with cafeteria",
      "SALE / Lease": "Lease",
      "Contacted By": "Kalyan Vaddepalli",
      "Lead Date": "2026-09-15",
      "Budget": "₹ 28 Lakhs / Month",
      "Lead Status": "In Discussion",
      "Follow Up 1": "2026-09-22",
      "Follow Up 2": "2026-09-30",
      "Follow Up 3": "2026-10-10",
      "Last Update": "2026-09-28"
    },
    {
      "Brief Desc": "High Street Retail Showroom",
      "Name": "Ananya Sharma",
      "Email": "ananya@sharmaretail.com",
      "Mobile": "+91 98200 54321",
      "WhatsApp": "+91 98200 54321",
      "Locality": "Banjara Hills, Hyderabad",
      "Requirement Brief By Client": "Ground floor 4,500 sq.ft retail frontage with main road visibility",
      "SALE / Lease": "Lease",
      "Contacted By": "Sales Team",
      "Lead Date": "2026-09-18",
      "Budget": "₹ 6.5 Lakhs / Month",
      "Lead Status": "New",
      "Follow Up 1": "2026-09-25",
      "Follow Up 2": "",
      "Follow Up 3": "",
      "Last Update": "2026-09-20"
    },
    {
      "Brief Desc": "E-Commerce Logistics Hub",
      "Name": "Rajesh Nambiar",
      "Email": "rajesh@logixware.com",
      "Mobile": "+91 99400 98765",
      "WhatsApp": "+91 99400 98765",
      "Locality": "Shamshabad, Hyderabad",
      "Requirement Brief By Client": "1,20,000 sq.ft Grade A warehouse with 12m clear height & 10 dock doors",
      "SALE / Lease": "SALE",
      "Contacted By": "Kalyan Vaddepalli",
      "Lead Date": "2026-09-22",
      "Budget": "₹ 45 Cr",
      "Lead Status": "Contacted",
      "Follow Up 1": "2026-10-02",
      "Follow Up 2": "2026-10-15",
      "Follow Up 3": "",
      "Last Update": "2026-09-29"
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '16_Field_Directory_Template');

  if (format === 'csv') {
    XLSX.writeFile(workbook, 'Client_Lead_16_Field_Template.csv', { bookType: 'csv' });
  } else {
    XLSX.writeFile(workbook, 'Client_Lead_16_Field_Template.xlsx', { bookType: 'xlsx' });
  }
}
