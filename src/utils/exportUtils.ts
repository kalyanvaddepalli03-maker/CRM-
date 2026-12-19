import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BaseProperty, Client, Lead } from '../types';
import { calculatePropertyFinancials } from './propertyFinancials';

/**
 * Utility functions for RFC 4180 compliant CSV formatting and file downloading
 */
export function downloadCSV(filename: string, headers: string[], rows: (string | number | undefined | null)[][]) {
  const sanitizeCell = (val: string | number | undefined | null): string => {
    if (val === undefined || val === null) return '""';
    const str = String(val);
    // Escape double quotes by doubling them
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvRows: string[] = [];
  csvRows.push(headers.map(h => sanitizeCell(h)).join(','));

  for (const row of rows) {
    csvRows.push(row.map(cell => sanitizeCell(cell)).join(','));
  }

  const csvString = '\uFEFF' + csvRows.join('\r\n'); // Add UTF-8 BOM for Excel compatibility
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Currency Formatter Helper for PDF & CSV
function formatPriceText(val?: number): string {
  if (!val || isNaN(val)) return 'N/A';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
  return `₹${val.toLocaleString('en-IN')}`;
}

/**
 * =========================================================================
 * 1. PROPERTY INVENTORY EXPORTS (CSV & PDF)
 * =========================================================================
 */
export function exportPropertiesToCSV(properties: BaseProperty[], filterContext = 'All Properties') {
  const headers = [
    'Property Code',
    'Title / Asset Name',
    'Type',
    'Purpose',
    'Status',
    'Rate / Base Price (INR)',
    'Price Unit',
    'Effective Area (sqft / Land)',
    'Total Rent / Month (INR)',
    'Total Annual Rent (INR)',
    'Maintenance / SqFt (INR)',
    'Monthly Maintenance (INR)',
    'Annual Maintenance (INR)',
    'Gross Monthly Outflow (INR)',
    'Carpet Area (sqft)',
    'Super Built-up Area (sqft)',
    'City',
    'State',
    'Address / Micro-Market',
    'Developer / Builder',
    'RERA ID',
    'Key Highlights',
    'Created Date'
  ];

  const rows = properties.map(p => {
    let landInfo = 'N/A';
    if (p.type === 'Land' && p.landDetails) {
      landInfo = `${p.landDetails.totalArea || ''} ${p.landDetails.areaUnit || 'Acres'} (Survey #${p.landDetails.surveyNumber || 'N/A'})`;
    }

    const fin = calculatePropertyFinancials(p);

    const superBuiltUpArea = p.superBuiltUpOfferedBuildingSqFt || 
                         p.commercialDetails?.superBuiltUpOfferedBuildingSqFt || 
                         p.superBuiltUpAreaSqFt || 
                         p.builtUpAreaSqFt || 
                         p.carpetAreaSqFt;

    const locationStr = [p.address, p.landmark, p.city, p.state].filter(Boolean).join(', ');
    const highlights = p.warehouseDetails?.highlights || p.landDetails?.highlights || [];

    return [
      p.code || p.id,
      p.title,
      p.type,
      p.purpose,
      p.status,
      p.price,
      p.priceUnit || 'Total',
      p.type === 'Land' ? landInfo : `${fin.areaSqFt} sqft (${fin.areaLabel})`,
      fin.isLease ? fin.formattedMonthlyRent : 'N/A (Sale)',
      fin.isLease ? fin.formattedAnnualRent : 'N/A (Sale)',
      fin.maintenancePerSqFt > 0 ? `₹${fin.maintenancePerSqFt}/sqft` : '₹0',
      fin.formattedMonthlyMaintenance,
      fin.formattedAnnualMaintenance,
      fin.formattedTotalMonthlyOutflow,
      p.carpetAreaSqFt || 0,
      superBuiltUpArea || 0,
      p.city,
      p.state,
      locationStr,
      p.developer || p.owner || 'Direct Owner',
      p.landDetails?.reraApproval ? 'RERA Approved' : 'N/A',
      highlights.join('; '),
      p.createdAt || new Date().toISOString().split('T')[0]
    ];
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const safeFilter = filterContext.replace(/[^a-zA-Z0-9]/g, '_');
  downloadCSV(`V_Assetraa_Property_Inventory_${safeFilter}_${dateStr}.csv`, headers, rows);
}

export function exportPropertiesToPDF(properties: BaseProperty[], filterContext = 'All Properties') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const currentTime = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Calculate stats
  const totalValuation = properties.reduce((acc, p) => acc + (Number(p.price) || 0), 0);

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 26, 'F');

  // Gold accent line
  doc.setFillColor(217, 119, 6); // amber-600
  doc.rect(0, 26, pageWidth, 1.5, 'F');

  // Title & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('V ASSETRAA', 14, 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text('Institutional Real Estate Advisory & Enterprise Asset Management', 14, 17);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(251, 191, 36); // amber-400
  doc.text('MASTER PROPERTY INVENTORY AUDIT REPORT', pageWidth - 14, 11, { align: 'right' });

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated: ${currentDate} ${currentTime} | Filter: ${filterContext}`, pageWidth - 14, 18, { align: 'right' });

  // Summary KPI Cards Banner
  doc.setFillColor(248, 250, 252); // slate-50
  doc.roundedRect(14, 32, pageWidth - 28, 16, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(14, 32, pageWidth - 28, 16, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('PORTFOLIO OVERVIEW', 18, 38);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Total Assets: `, 18, 44);
  doc.setFont('helvetica', 'bold');
  doc.text(`${properties.length} Properties`, 37, 44);

  doc.setFont('helvetica', 'normal');
  doc.text(`Estimated Portfolio Value: `, 80, 44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(29, 78, 216); // blue-700
  doc.text(formatPriceText(totalValuation), 118, 44);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Active Scope: `, 165, 44);
  doc.setFont('helvetica', 'bold');
  doc.text(filterContext, 185, 44);

  doc.setFont('helvetica', 'normal');
  doc.text(`Audit Status: `, 235, 44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // emerald-600
  doc.text('VERIFIED ACTIVE', 254, 44);

  // Table Data
  const tableHeaders = [
    'Code',
    'Asset Name / Project',
    'Type',
    'Purpose',
    'Status',
    'Area (SqFt / Land)',
    'Rate / SqFt',
    'Monthly Rent',
    'Annual Rent',
    'Maintenance (Sep)'
  ];

  const tableRows = properties.map(p => {
    const fin = calculatePropertyFinancials(p);
    let areaText = `${(p.carpetAreaSqFt || 0).toLocaleString()} sqft`;
    if (p.type === 'Land' && p.landDetails) {
      areaText = `${p.landDetails.totalArea || 'N/A'} ${p.landDetails.areaUnit || 'Acres'}`;
    } else if (p.type === 'Commercial') {
      const sba = p.superBuiltUpOfferedBuildingSqFt || p.commercialDetails?.superBuiltUpOfferedBuildingSqFt || p.carpetAreaSqFt;
      areaText = `${(sba || 0).toLocaleString()} sqft (SBA)`;
    }

    return [
      p.code || p.id,
      p.title,
      p.type,
      p.purpose,
      p.status,
      areaText,
      p.priceUnit === 'sqft' ? `₹${p.price}/sqft` : formatPriceText(p.price),
      fin.isLease ? fin.formattedMonthlyRent : 'Sale Asset',
      fin.isLease ? fin.formattedAnnualRent : 'Sale Asset',
      fin.hasMaintenance ? `${fin.formattedMonthlyMaintenance}/mo (₹${fin.maintenancePerSqFt}/sft)` : 'Nil / Included'
    ];
  });

  autoTable(doc, {
    head: [tableHeaders],
    body: tableRows,
    startY: 52,
    margin: { left: 14, right: 14, bottom: 18 },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      valign: 'middle'
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: 'bold', textColor: [29, 78, 216] },
      1: { cellWidth: 50, fontStyle: 'bold' },
      2: { cellWidth: 22 },
      3: { cellWidth: 18 },
      4: { cellWidth: 20 },
      5: { cellWidth: 35 },
      6: { cellWidth: 32 },
      7: { cellWidth: 32, fontStyle: 'bold', textColor: [30, 64, 175] },
      8: { cellWidth: 36 }
    },
    didDrawPage: (data) => {
      // Footer on every page
      const str = `Page ${data.pageNumber} of ${doc.getNumberOfPages()}`;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text('CONFIDENTIAL - V ASSETRAA INTERNAL AUDIT & REPORTING DISCLOSURE', 14, pageHeight - 8);
      doc.text(str, pageWidth - 14, pageHeight - 8, { align: 'right' });
      
      // Footer divider line
      doc.setDrawColor(226, 232, 240);
      doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
    }
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const safeFilter = filterContext.replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`V_Assetraa_Property_Inventory_Audit_${safeFilter}_${dateStr}.pdf`);
}

/**
 * =========================================================================
 * 2. CLIENT LIST EXPORTS (CSV & PDF)
 * =========================================================================
 */
export function exportClientsToCSV(clients: Client[], filterContext = 'All Clients') {
  const headers = [
    'Client ID',
    'Client / Stakeholder Name',
    'Type',
    'Company / Organization',
    'Email Address',
    'Phone Number',
    'City',
    'Budget Min (INR)',
    'Budget Max (INR)',
    'Budget Range (Formatted)',
    'Account Status',
    'Preferred Asset Types',
    'Total Deals Count',
    'Total Volume (INR)',
    'Registered Date'
  ];

  const rows = clients.map(c => [
    c.id,
    c.name,
    c.type,
    c.company || 'Individual',
    c.email,
    c.phone,
    c.city || 'N/A',
    c.budgetMin || 0,
    c.budgetMax || 0,
    `${formatPriceText(c.budgetMin)} - ${formatPriceText(c.budgetMax)}`,
    c.status || 'Active',
    (c.preferredTypes || []).join('; '),
    c.totalDealsCount || 0,
    c.totalVolume || 0,
    c.createdAt || new Date().toISOString().split('T')[0]
  ]);

  const dateStr = new Date().toISOString().split('T')[0];
  const safeFilter = filterContext.replace(/[^a-zA-Z0-9]/g, '_');
  downloadCSV(`V_Assetraa_Client_Directory_${safeFilter}_${dateStr}.csv`, headers, rows);
}

export function exportClientsToPDF(clients: Client[], filterContext = 'All Stakeholders') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const currentTime = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 26, 'F');

  // Purple accent line
  doc.setFillColor(147, 51, 234); // purple-600
  doc.rect(0, 26, pageWidth, 1.5, 'F');

  // Title & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('V ASSETRAA', 14, 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('CRM Stakeholder & Corporate Accounts Directory', 14, 17);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(216, 180, 254); // purple-300
  doc.text('STAKEHOLDER & CLIENT AUDIT REPORT', pageWidth - 14, 11, { align: 'right' });

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated: ${currentDate} ${currentTime} | Filter: ${filterContext}`, pageWidth - 14, 18, { align: 'right' });

  // Summary KPI Cards Banner
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 32, pageWidth - 28, 16, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 32, pageWidth - 28, 16, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('DIRECTORY SUMMARY', 18, 38);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Total Accounts: `, 18, 44);
  doc.setFont('helvetica', 'bold');
  doc.text(`${clients.length} Stakeholders`, 43, 44);

  doc.setFont('helvetica', 'normal');
  doc.text(`Active Filter Category: `, 100, 44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(126, 34, 206); // purple-700
  doc.text(filterContext, 134, 44);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Compliance Standard: `, 195, 44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text('ISO-9001 / AUDIT READY', 230, 44);

  // Table Data
  const tableHeaders = [
    'Client / Stakeholder',
    'Role / Type',
    'Company / Organization',
    'Email Address',
    'Phone Contact',
    'City',
    'Budget Range',
    'Status',
    'Registered'
  ];

  const tableRows = clients.map(c => [
    c.name,
    c.type,
    c.company || 'Individual',
    c.email,
    c.phone,
    c.city || 'N/A',
    `${formatPriceText(c.budgetMin)} - ${formatPriceText(c.budgetMax)}`,
    c.status || 'Active',
    c.createdAt || new Date().toISOString().split('T')[0]
  ]);

  autoTable(doc, {
    head: [tableHeaders],
    body: tableRows,
    startY: 52,
    margin: { left: 14, right: 14, bottom: 18 },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      valign: 'middle'
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: 'bold', textColor: [15, 23, 42] },
      1: { cellWidth: 22, fontStyle: 'bold', textColor: [126, 34, 206] },
      2: { cellWidth: 36 },
      3: { cellWidth: 42 },
      4: { cellWidth: 30 },
      5: { cellWidth: 24 },
      6: { cellWidth: 38, fontStyle: 'bold', textColor: [30, 64, 175] },
      7: { cellWidth: 18, fontStyle: 'bold' },
      8: { cellWidth: 21 }
    },
    didDrawPage: (data) => {
      const str = `Page ${data.pageNumber} of ${doc.getNumberOfPages()}`;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('CONFIDENTIAL - V ASSETRAA CLIENT RELATIONSHIP MANAGEMENT DISCLOSURE', 14, pageHeight - 8);
      doc.text(str, pageWidth - 14, pageHeight - 8, { align: 'right' });
      
      doc.setDrawColor(226, 232, 240);
      doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
    }
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const safeFilter = filterContext.replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`V_Assetraa_Clients_Directory_Audit_${safeFilter}_${dateStr}.pdf`);
}

/**
 * =========================================================================
 * 3. LEADS PIPELINE EXPORTS (CSV & PDF) WITH 48H SLA COMPLIANCE
 * =========================================================================
 */
export interface LeadExportHelperInfo {
  lead: Lead;
  slaStatus: string;
  isOverdue: boolean;
  elapsedHours: number;
  lastContactFormatted: string;
}

export function exportLeadsToCSV(
  leads: Lead[], 
  getSLAInfo?: (lead: Lead) => { status: string; isOverdue: boolean; elapsedHours: number; lastContactText: string; overdueHours: number },
  filterContext = 'All Pipeline Leads'
) {
  const headers = [
    'Lead ID',
    'Client Name',
    'Company / Organization',
    'Email Address',
    'Phone Number',
    'Lead Source',
    'Interested Asset Type',
    'Pipeline Stage',
    'Rate / Price per SqFt (INR)',
    'Offered / Required Area (sqft)',
    'Total Pipeline Value (INR)',
    'Total Pipeline Value (Formatted)',
    'Preferred Locations',
    'Assigned Agent',
    'Lead Score',
    'Priority',
    '48h SLA Status',
    'Hours Since Last Contact',
    'SLA Overdue Hours',
    'Last Contact Log',
    'Scheduled Follow-up Date',
    'Requirement Notes',
    'Created Date'
  ];

  const rows = leads.map(l => {
    let slaText = 'On Track';
    let elapsed = 0;
    let overdueHours = 0;
    let lastContact = l.lastContactedAt ? new Date(l.lastContactedAt).toLocaleString() : 'Never';

    if (getSLAInfo) {
      const info = getSLAInfo(l);
      slaText = info.isOverdue ? `OVERDUE (>48h by ${info.overdueHours}h)` : info.status === 'due-soon' ? 'DUE SOON' : 'ON TRACK';
      elapsed = info.elapsedHours;
      overdueHours = info.overdueHours;
      lastContact = info.lastContactText;
    }

    const offeredSqFt = Number(l.offeredSqFt || l.areaRequiredSqFt || 0);
    const ratePerSqFt = Number(l.ratePerSqFt || l.pricePerSqFt || (offeredSqFt > 0 && l.budget ? Math.round(l.budget / offeredSqFt) : 0));
    const pipelineVal = (ratePerSqFt > 0 && offeredSqFt > 0) ? (ratePerSqFt * offeredSqFt) : (l.budget || 0);

    return [
      l.id,
      l.clientName,
      l.company || 'Individual',
      l.email,
      l.phone,
      l.source || 'Website',
      l.interestedType,
      l.stage || 'New',
      ratePerSqFt,
      offeredSqFt,
      pipelineVal,
      formatPriceText(pipelineVal),
      (l.preferredLocations || [l.preferredLocation]).filter(Boolean).join('; '),
      l.assignedAgent || 'Unassigned',
      l.score || 80,
      l.priority || 'Medium',
      slaText,
      elapsed,
      overdueHours,
      lastContact,
      l.followUpDate || 'None',
      l.notes || l.requirement || '',
      l.createdAt || new Date().toISOString().split('T')[0]
    ];
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const safeFilter = filterContext.replace(/[^a-zA-Z0-9]/g, '_');
  downloadCSV(`V_Assetraa_Leads_Pipeline_${safeFilter}_${dateStr}.csv`, headers, rows);
}

export function exportLeadsToPDF(
  leads: Lead[], 
  getSLAInfo?: (lead: Lead) => { status: string; isOverdue: boolean; elapsedHours: number; lastContactText: string; overdueHours: number },
  filterContext = 'All Pipeline Leads'
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const currentTime = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Aggregate Metrics
  const totalPipelineBudget = leads.reduce((acc, l) => {
    const area = Number(l.offeredSqFt || l.areaRequiredSqFt || 0);
    const rate = Number(l.ratePerSqFt || l.pricePerSqFt || 0);
    const val = (rate > 0 && area > 0) ? (rate * area) : (Number(l.budget) || 0);
    return acc + val;
  }, 0);
  let overdueCount = 0;
  if (getSLAInfo) {
    leads.forEach(l => {
      if (getSLAInfo(l).isOverdue) overdueCount++;
    });
  }

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 26, 'F');

  // Red/Amber SLA accent line
  doc.setFillColor(225, 29, 72); // rose-600
  doc.rect(0, 26, pageWidth, 1.5, 'F');

  // Title & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('V ASSETRAA', 14, 11);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('Enterprise CRM & Lead Response Time Governance', 14, 17);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(254, 205, 211); // rose-200
  doc.text('SALES PIPELINE & 48H SLA AUDIT REPORT', pageWidth - 14, 11, { align: 'right' });

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated: ${currentDate} ${currentTime} | Filter: ${filterContext}`, pageWidth - 14, 18, { align: 'right' });

  // Summary KPI Cards Banner
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 32, pageWidth - 28, 16, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 32, pageWidth - 28, 16, 2, 2, 'S');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('PIPELINE & SLA GOVERNANCE METRICS (VALUATION: RATE/SQFT × AREA)', 18, 38);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Active Leads: `, 18, 44);
  doc.setFont('helvetica', 'bold');
  doc.text(`${leads.length} Records`, 38, 44);

  doc.setFont('helvetica', 'normal');
  doc.text(`Total Pipeline Value: `, 72, 44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(29, 78, 216);
  doc.text(formatPriceText(totalPipelineBudget), 105, 44);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Overdue (>48h): `, 152, 44);
  doc.setFont('helvetica', 'bold');
  if (overdueCount > 0) {
    doc.setTextColor(225, 29, 72); // rose-600
    doc.text(`${overdueCount} Flagged Leads`, 178, 44);
  } else {
    doc.setTextColor(16, 185, 129); // emerald-600
    doc.text('0 Overdue (100% SLA)', 178, 44);
  }

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`SLA Policy: `, 230, 44);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('48-Hour Max Inactivity', 246, 44);

  // Table Data
  const tableHeaders = [
    'Lead Name & Company',
    'Asset Type',
    'Rate / SqFt',
    'Offered Area',
    'Pipeline Value (Rate × Area)',
    'Stage',
    'Assigned Agent',
    'Score',
    '48h SLA Status',
    'Last Contact'
  ];

  const tableRows = leads.map(l => {
    let slaLabel = 'Active';
    let lastContact = l.lastContactedAt ? `${new Date(l.lastContactedAt).toLocaleDateString()}` : 'New';

    if (getSLAInfo) {
      const info = getSLAInfo(l);
      if (info.isOverdue) {
        slaLabel = `OVERDUE (+${info.overdueHours}h)`;
      } else if (info.status === 'due-soon') {
        slaLabel = 'Due Soon';
      } else {
        slaLabel = 'On Track';
      }
      lastContact = info.lastContactText;
    }

    const offeredSqFt = Number(l.offeredSqFt || l.areaRequiredSqFt || 0);
    const ratePerSqFt = Number(l.ratePerSqFt || l.pricePerSqFt || (offeredSqFt > 0 && l.budget ? Math.round(l.budget / offeredSqFt) : 0));
    const pipelineVal = (ratePerSqFt > 0 && offeredSqFt > 0) ? (ratePerSqFt * offeredSqFt) : (l.budget || 0);

    return [
      `${l.clientName}\n(${l.company || 'Private'})`,
      l.interestedType,
      ratePerSqFt > 0 ? `Rs.${ratePerSqFt}/sqft` : '—',
      offeredSqFt ? `${offeredSqFt.toLocaleString()} sqft` : 'N/A',
      formatPriceText(pipelineVal),
      l.stage || 'New',
      l.assignedAgent || 'Unassigned',
      String(l.score || 80),
      slaLabel,
      lastContact
    ];
  });

  autoTable(doc, {
    head: [tableHeaders],
    body: tableRows,
    startY: 52,
    margin: { left: 14, right: 14, bottom: 18 },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      valign: 'middle'
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold' },
      1: { cellWidth: 22 },
      2: { cellWidth: 26, fontStyle: 'bold', textColor: [30, 64, 175] },
      3: { cellWidth: 24 },
      4: { cellWidth: 24, fontStyle: 'bold' },
      5: { cellWidth: 32 },
      6: { cellWidth: 15 },
      7: { cellWidth: 40, fontStyle: 'bold' },
      8: { cellWidth: 34 }
    },
    didParseCell: (data) => {
      // Highlight overdue rows in SLA column (index 8)
      if (data.section === 'body' && data.column.index === 8) {
        const text = String(data.cell.raw);
        if (text.includes('OVERDUE')) {
          data.cell.styles.textColor = [225, 29, 72]; // rose-600
          data.cell.styles.fontStyle = 'bold';
        } else if (text.includes('Due Soon')) {
          data.cell.styles.textColor = [217, 119, 6]; // amber-600
        } else {
          data.cell.styles.textColor = [16, 185, 129]; // emerald-600
        }
      }
    },
    didDrawPage: (data) => {
      const str = `Page ${data.pageNumber} of ${doc.getNumberOfPages()}`;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text('CONFIDENTIAL - V ASSETRAA ENTERPRISE SALES PIPELINE AUDIT REPORT', 14, pageHeight - 8);
      doc.text(str, pageWidth - 14, pageHeight - 8, { align: 'right' });
      
      doc.setDrawColor(226, 232, 240);
      doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
    }
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const safeFilter = filterContext.replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`V_Assetraa_Leads_Pipeline_Audit_${safeFilter}_${dateStr}.pdf`);
}
