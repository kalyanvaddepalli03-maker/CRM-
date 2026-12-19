import nodemailer from 'nodemailer';

export interface EmailLogEntry {
  id: string;
  type: 'new_lead' | 'site_visit_confirmed' | 'test_alert';
  subject: string;
  to: string[];
  cc?: string[];
  from: string;
  previewText: string;
  htmlContent: string;
  status: 'delivered' | 'sent' | 'queued' | 'simulated';
  timestamp: string;
  metadata: Record<string, any>;
}

// In-memory store for delivery audit logs (persists across API calls during server lifecycle)
const emailAuditLogs: EmailLogEntry[] = [];

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(rawUrl: string | undefined, fallback: string): string {
  if (!rawUrl) return fallback;
  try {
    const parsed = new URL(rawUrl);
    if (['https:', 'http:'].includes(parsed.protocol)) {
      return escapeHtml(parsed.toString());
    }
  } catch {
    // Fallback below
  }
  return escapeHtml(fallback);
}

function sanitizePhoneHref(phone: string | undefined): string {
  const cleaned = String(phone ?? '').replace(/[^0-9+]/g, '');
  return cleaned ? `tel:${escapeHtml(cleaned)}` : '#';
}

function sanitizeMailtoHref(email: string | undefined, subject?: string): string {
  const trimmed = String(email ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return '#';
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : '';
  return `mailto:${escapeHtml(trimmed)}${escapeHtml(query)}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Helper to format Indian Currency
function formatCurrency(val?: number): string {
  if (!val || isNaN(val)) return '₹N/A';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
  return `₹${val.toLocaleString('en-IN')}`;
}

/**
 * HTML Email Generator for New CRM Lead Alerts
 */
export function generateNewLeadEmailTemplate(lead: {
  id: string;
  clientName: string;
  company?: string;
  email: string;
  phone: string;
  interestedType?: string;
  budget?: number;
  areaRequiredSqFt?: number;
  preferredLocation?: string;
  assignedAgent?: string;
  assignedExecutive?: string;
  priority?: string;
  source?: string;
  requirement?: string;
  notes?: string;
  score?: number;
  createdAt?: string;
}) {
  const agent = escapeHtml(lead.assignedAgent || lead.assignedExecutive || 'Sales Desk');
  const priorityLabel = escapeHtml(lead.priority || 'Medium');
  const priorityColor = lead.priority === 'High' ? '#dc2626' : lead.priority === 'Low' ? '#16a34a' : '#d97706';
  const budgetFormatted = escapeHtml(formatCurrency(lead.budget));
  const nowStr = escapeHtml(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
  const clientName = escapeHtml(lead.clientName);
  const company = escapeHtml(lead.company || 'Private Individual / Non-corporate');
  const phoneDisplay = escapeHtml(lead.phone || 'Not Provided');
  const phoneHref = sanitizePhoneHref(lead.phone);
  const emailDisplay = escapeHtml(lead.email || 'Not Provided');
  const emailHref = sanitizeMailtoHref(lead.email, 'Regarding Your Real Estate Requirement - V ASSETRAA');
  const assetClass = escapeHtml(lead.interestedType || 'Commercial');
  const leadScore = Number.isFinite(Number(lead.score)) ? Math.max(0, Math.min(100, Number(lead.score))) : 85;
  const areaDisplay = lead.areaRequiredSqFt && !isNaN(Number(lead.areaRequiredSqFt))
    ? `${Number(lead.areaRequiredSqFt).toLocaleString('en-IN')} sq.ft.`
    : 'Not Specified';
  const preferredLocation = escapeHtml(lead.preferredLocation || 'Hyderabad / Primary Metro');
  const source = escapeHtml(lead.source || 'Website Lead Portal');
  const notes = escapeHtml(lead.notes || lead.requirement || 'Client seeking high-efficiency space ready for occupancy.');
  const leadId = escapeHtml(lead.id);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Lead Alert - V ASSETRAA CRM</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f1f5f9; padding: 30px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.07), 0 8px 10px -6px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td style="background-color: #0f172a; padding: 24px 30px; text-align: left; border-bottom: 3px solid #d97706;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <div style="font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; text-transform: uppercase;">
                      V ASSETRAA
                    </div>
                    <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">
                      Enterprise Real Estate CRM &amp; Advisory Pipeline
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; background-color: ${priorityColor}; color: #ffffff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">
                      ${priorityLabel} Priority
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 28px 30px 20px 30px;">
              <div style="font-size: 12px; font-weight: 700; color: #d97706; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
                Real-Time Pipeline Notification
              </div>
              <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                New Lead Assigned: ${clientName}
              </h1>
              <p style="margin: 8px 0 0 0; font-size: 13px; color: #475569; line-height: 1.5;">
                A new prospective buyer/tenant requirement has entered the CRM pipeline and has been assigned to <strong>${agent}</strong>.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
                <tr>
                  <td width="33%" align="center" style="border-right: 1px solid #e2e8f0; padding: 6px 10px;">
                    <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Budget / Valuation</div>
                    <div style="font-size: 15px; font-weight: 800; color: #1e3a8a; margin-top: 4px;">${budgetFormatted}</div>
                  </td>
                  <td width="33%" align="center" style="border-right: 1px solid #e2e8f0; padding: 6px 10px;">
                    <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Asset Class</div>
                    <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 4px;">${assetClass}</div>
                  </td>
                  <td width="33%" align="center" style="padding: 6px 10px;">
                    <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Lead Score</div>
                    <div style="font-size: 15px; font-weight: 800; color: #16a34a; margin-top: 4px;">${leadScore}/100</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 24px 30px;">
              <div style="font-size: 12px; font-weight: 700; color: #334155; text-transform: uppercase; margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">
                Lead Profile &amp; Requirement Specs
              </div>
              <table width="100%" cellspacing="0" cellpadding="8" border="0" style="font-size: 13px; color: #1e293b;">
                <tr style="background-color: #ffffff;">
                  <td width="35%" style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Organization / Company:</td>
                  <td style="font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${company}</td>
                </tr>
                <tr style="background-color: #f8fafc;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Contact Phone:</td>
                  <td style="font-weight: 700; color: #2563eb; border-bottom: 1px solid #f1f5f9;">
                    <a href="${phoneHref}" style="color: #2563eb; text-decoration: none;">${phoneDisplay}</a>
                  </td>
                </tr>
                <tr style="background-color: #ffffff;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Email Address:</td>
                  <td style="font-weight: 700; color: #2563eb; border-bottom: 1px solid #f1f5f9;">
                    <a href="${emailHref}" style="color: #2563eb; text-decoration: none;">${emailDisplay}</a>
                  </td>
                </tr>
                <tr style="background-color: #f8fafc;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Area Required:</td>
                  <td style="font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${escapeHtml(areaDisplay)}</td>
                </tr>
                <tr style="background-color: #ffffff;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Preferred Micro-Market:</td>
                  <td style="font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${preferredLocation}</td>
                </tr>
                <tr style="background-color: #f8fafc;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Acquisition Source:</td>
                  <td style="font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${source}</td>
                </tr>
                <tr style="background-color: #ffffff;">
                  <td style="color: #64748b; font-weight: 600; vertical-align: top;">Requirement Notes:</td>
                  <td style="color: #334155; line-height: 1.4;">${notes}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 24px 30px;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 14px;">
                <tr>
                  <td>
                    <div style="font-size: 11px; font-weight: 800; color: #92400e; text-transform: uppercase; letter-spacing: 0.5px;">
                      48-Hour CRM SLA Governance Policy
                    </div>
                    <div style="font-size: 12px; color: #78350f; margin-top: 4px; line-height: 1.4;">
                      First client contact must occur within <strong>48 hours</strong> of intake. Overdue accounts will trigger automated executive escalations.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 30px 30px; text-align: center;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <a href="${phoneHref}" style="display: inline-block; background-color: #2563eb; color: #ffffff; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 10px; margin-right: 10px;">
                      Call ${clientName}
                    </a>
                    <a href="${emailHref}" style="display: inline-block; background-color: #0f172a; color: #ffffff; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 10px;">
                      Send Introduction Email
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 30px; border-top: 1px solid #e2e8f0; text-align: center;">
              <div style="font-size: 11px; color: #64748b; line-height: 1.5;">
                This is an automated dispatch from the <strong>V ASSETRAA ERP &amp; CRM Platform</strong>.<br>
                Dispatched to Sales Team at <strong>${nowStr}</strong> | Lead ID: <code>${leadId}</code>
              </div>
              <div style="font-size: 10px; color: #94a3b8; margin-top: 8px;">
                V ASSETRAA | Institutional Advisory &amp; Capital Solutions | Hyderabad, India
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  return html;
}

/**
 * HTML Email Generator for Confirmed Site Visit Alerts
 */
export function generateSiteVisitEmailTemplate(visit: {
  id: string;
  propertyId: string;
  propertyTitle: string;
  clientName: string;
  clientPhone: string;
  assignedExecutive?: string;
  agentName?: string;
  date: string;
  time: string;
  status: string;
  googleMapsUrl?: string;
  reminderMinutesBefore?: number;
  feedback?: string;
  propertyAddress?: string;
  propertyType?: string;
}) {
  const executive = escapeHtml(visit.agentName || visit.assignedExecutive || 'Sales Executive');
  const fallbackMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(visit.propertyTitle || 'Real Estate')}`;
  const mapsUrl = sanitizeUrl(visit.googleMapsUrl, fallbackMapsUrl);
  const nowStr = escapeHtml(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
  const propertyTitle = escapeHtml(visit.propertyTitle);
  const clientName = escapeHtml(visit.clientName);
  const phoneDisplay = escapeHtml(visit.clientPhone || 'Not Provided');
  const phoneHref = sanitizePhoneHref(visit.clientPhone);
  const dateDisplay = escapeHtml(visit.date);
  const timeDisplay = escapeHtml(visit.time);
  const propertyAddress = escapeHtml(visit.propertyAddress || 'Financial District / HITEC City Corridor, Hyderabad');
  const reminder = Number.isFinite(Number(visit.reminderMinutesBefore)) ? Number(visit.reminderMinutesBefore) : 60;
  const feedback = escapeHtml(visit.feedback || 'Carry printed spec sheets and floor layout blueprints for client inspection.');
  const visitId = escapeHtml(visit.id);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Site Visit Confirmed - V ASSETRAA CRM</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f1f5f9; padding: 30px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.07), 0 8px 10px -6px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td style="background-color: #0f172a; padding: 24px 30px; text-align: left; border-bottom: 3px solid #4f46e5;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <div style="font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; text-transform: uppercase;">
                      V ASSETRAA
                    </div>
                    <div style="font-size: 11px; color: #cbd5e1; margin-top: 2px;">
                      Site Tour Scheduler &amp; Field Operations
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; background-color: #10b981; color: #ffffff; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px;">
                      CONFIRMED TOUR
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 28px 30px 20px 30px;">
              <div style="font-size: 12px; font-weight: 700; color: #4f46e5; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
                Calendar &amp; Site Walkthrough Dispatch
              </div>
              <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                Site Visit Confirmed: ${propertyTitle}
              </h1>
              <p style="margin: 8px 0 0 0; font-size: 13px; color: #475569; line-height: 1.5;">
                A property walkthrough has been confirmed for <strong>${clientName}</strong> on <strong>${dateDisplay} at ${timeDisplay}</strong>.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 14px;">
                <tr>
                  <td width="50%" align="center" style="border-right: 1px solid #bbf7d0; padding: 6px 12px;">
                    <div style="font-size: 10px; font-weight: 700; color: #166534; text-transform: uppercase;">Tour Date &amp; Time</div>
                    <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 4px;">${dateDisplay} @ ${timeDisplay}</div>
                  </td>
                  <td width="50%" align="center" style="padding: 6px 12px;">
                    <div style="font-size: 10px; font-weight: 700; color: #166534; text-transform: uppercase;">Hosting Executive</div>
                    <div style="font-size: 14px; font-weight: 800; color: #1e3a8a; margin-top: 4px;">${executive}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 24px 30px;">
              <div style="font-size: 12px; font-weight: 700; color: #334155; text-transform: uppercase; margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">
                Walkthrough Details &amp; Client Information
              </div>
              <table width="100%" cellspacing="0" cellpadding="8" border="0" style="font-size: 13px; color: #1e293b;">
                <tr style="background-color: #ffffff;">
                  <td width="35%" style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Property / Asset:</td>
                  <td style="font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${propertyTitle}</td>
                </tr>
                <tr style="background-color: #f8fafc;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Client Name:</td>
                  <td style="font-weight: 700; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${clientName}</td>
                </tr>
                <tr style="background-color: #ffffff;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Client Phone:</td>
                  <td style="font-weight: 700; color: #2563eb; border-bottom: 1px solid #f1f5f9;">
                    <a href="${phoneHref}" style="color: #2563eb; text-decoration: none;">${phoneDisplay}</a>
                  </td>
                </tr>
                <tr style="background-color: #f8fafc;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Property Address:</td>
                  <td style="font-weight: 600; color: #334155; border-bottom: 1px solid #f1f5f9;">${propertyAddress}</td>
                </tr>
                <tr style="background-color: #ffffff;">
                  <td style="color: #64748b; font-weight: 600; border-bottom: 1px solid #f1f5f9;">Pre-Tour Reminder:</td>
                  <td style="font-weight: 700; color: #d97706; border-bottom: 1px solid #f1f5f9;">${reminder} Minutes Prior</td>
                </tr>
                <tr style="background-color: #f8fafc;">
                  <td style="color: #64748b; font-weight: 600; vertical-align: top;">Instructions &amp; Notes:</td>
                  <td style="color: #334155; line-height: 1.4;">${feedback}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 24px 30px;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px;">
                <tr>
                  <td>
                    <div style="font-size: 11px; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: 0.5px;">
                      Site Walkthrough Protocol Checklist
                    </div>
                    <div style="font-size: 12px; color: #64748b; margin-top: 4px; line-height: 1.5;">
                      &bull; Ensure gate security pass is pre-authorized.<br>
                      &bull; Have physical or digital spec sheets ready for review.<br>
                      &bull; Log post-tour client feedback in the ERP system within 2 hours of completion.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 30px 30px 30px; text-align: center;">
              <table width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center">
                    <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #4f46e5; color: #ffffff; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 10px; margin-right: 10px;">
                      Open Route in Google Maps
                    </a>
                    <a href="${phoneHref}" style="display: inline-block; background-color: #0f172a; color: #ffffff; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 10px;">
                      Call Client
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 30px; border-top: 1px solid #e2e8f0; text-align: center;">
              <div style="font-size: 11px; color: #64748b; line-height: 1.5;">
                Automated Tour Dispatch from <strong>V ASSETRAA Site Operations</strong>.<br>
                Dispatched to Sales Team at <strong>${nowStr}</strong> | Tour ID: <code>${visitId}</code>
              </div>
              <div style="font-size: 10px; color: #94a3b8; margin-top: 8px;">
                V ASSETRAA | Institutional Advisory &amp; Capital Solutions
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  return html;
}

/**
 * Core Email Dispatcher Engine
 * Automatically routes through real SMTP transport if configured in environment,
 * or utilizes simulated delivery with full audit logs.
 */
export async function sendEmailNotification(payload: {
  type: 'new_lead' | 'site_visit_confirmed' | 'test_alert';
  subject: string;
  recipients?: string[];
  html: string;
  previewText?: string;
  metadata?: Record<string, any>;
}): Promise<EmailLogEntry> {
  const defaultSalesEmail = process.env.SALES_TEAM_EMAIL || 'sales-team@vassetraa.in';
  const defaultSender = process.env.NOTIFICATION_SENDER_EMAIL || 'notifications@vassetraa.in';

  const validRecipients = Array.isArray(payload.recipients)
    ? payload.recipients.map(r => String(r).trim()).filter(isValidEmail)
    : [];

  const toList = validRecipients.length > 0 ? validRecipients : [defaultSalesEmail];

  const logId = `eml-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = new Date().toISOString();

  let deliveryStatus: 'delivered' | 'sent' | 'queued' | 'simulated' = 'simulated';

  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_PORT === '465',
        auth: {
          user: smtpUser,
          pass: smtpPass
        }
      });

      await transporter.sendMail({
        from: `"V ASSETRAA CRM" <${defaultSender}>`,
        to: toList.join(', '),
        subject: payload.subject,
        html: payload.html
      });
      deliveryStatus = 'delivered';
      console.log(`[Email Service] Real SMTP email sent to ${toList.join(', ')}`);
    } catch (smtpErr) {
      console.warn('[Email Service] SMTP transport notice (falling back to audit log):', smtpErr);
      deliveryStatus = 'queued';
    }
  } else {
    console.log(`[Email Service] Simulated notification logged for:`, {
      to: toList,
      type: payload.type,
      logId
    });
    deliveryStatus = 'simulated';
  }

  const logEntry: EmailLogEntry = {
    id: logId,
    type: payload.type,
    subject: payload.subject,
    to: toList,
    from: `V ASSETRAA Notifications <${defaultSender}>`,
    previewText: payload.previewText || payload.subject,
    htmlContent: payload.html,
    status: deliveryStatus,
    timestamp,
    metadata: payload.metadata || {}
  };

  emailAuditLogs.unshift(logEntry);
  if (emailAuditLogs.length > 100) {
    emailAuditLogs.pop();
  }

  return logEntry;
}

export function getEmailAuditLogs(): EmailLogEntry[] {
  return emailAuditLogs;
}

export function getEmailLogById(id: string): EmailLogEntry | undefined {
  return emailAuditLogs.find(l => l.id === id);
}
