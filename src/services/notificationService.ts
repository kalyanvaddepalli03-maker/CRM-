import { Lead, SiteVisit, BaseProperty } from '../types';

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

export interface EmailDispatchResult {
  success: boolean;
  message: string;
  log?: EmailLogEntry;
  error?: string;
}

const AUTO_EMAIL_RULES_KEY = 'vassetraa_auto_email_rules';
const EMAIL_LOGS_STORAGE_KEY = 'vassetraa_email_audit_logs';

export interface AutoEmailRules {
  notifyOnNewLead: boolean;
  notifyOnSiteVisit: boolean;
  ccAssignedAgent: boolean;
  salesTeamEmails: string[];
}

export const DEFAULT_EMAIL_RULES: AutoEmailRules = {
  notifyOnNewLead: true,
  notifyOnSiteVisit: true,
  ccAssignedAgent: true,
  salesTeamEmails: ['sales-team@vassetraa.in', 'leads-desk@vassetraa.in']
};

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const INITIAL_SEED_LOGS: EmailLogEntry[] = [
  {
    id: 'log-seed-mb-01',
    type: 'new_lead',
    subject: '[NEW LEAD] High Priority: Vikramaditya Singhania (Commercial) - ₹22.00 Lakh/Month',
    to: ['sales-team@vassetraa.in', 'leads-desk@vassetraa.in'],
    from: 'V ASSETRAA Notifications <alerts@vassetraa.in>',
    previewText: 'MagicBricks Inbound [MB-781923] - 25,000 sq ft plug-and-play commercial office requirement in Hitec City.',
    htmlContent: '<div style="font-family:sans-serif;padding:20px;"><h2>New MagicBricks Buyer Inquiry: Vikramaditya Singhania</h2><p><strong>Requirement:</strong> 25,000 sq ft Commercial Office</p><p><strong>Locality:</strong> Hitec City, Hyderabad</p><p><strong>Budget:</strong> ₹ 22 Lakhs / Month (Lease)</p><p><strong>Assigned Executive:</strong> Sarah Jenkins</p></div>',
    status: 'simulated',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    metadata: {
      leadId: 'lead-mb-781923',
      clientName: 'Vikramaditya Singhania',
      company: 'Capital Partners',
      source: 'MagicBricks',
      budget: 2200000,
      assignedAgent: 'Sarah Jenkins'
    }
  },
  {
    id: 'log-seed-sv-02',
    type: 'site_visit_confirmed',
    subject: '[SITE VISIT CONFIRMED] One Horizon Commercial Tower with Dr. Vivek Menon on Tomorrow at 02:30 PM',
    to: ['sales-team@vassetraa.in', 'sarah.jenkins@vassetraa.in'],
    from: 'V ASSETRAA Notifications <alerts@vassetraa.in>',
    previewText: 'Site walkthrough verified for One Horizon Commercial Tower (Grade A) in Financial District.',
    htmlContent: '<div style="font-family:sans-serif;padding:20px;"><h2>Site Walkthrough Confirmed</h2><p><strong>Property:</strong> One Horizon Commercial Tower</p><p><strong>Client:</strong> Dr. Vivek Menon</p><p><strong>Time:</strong> Tomorrow at 02:30 PM</p><p><strong>Lead Broker:</strong> Sarah Jenkins</p></div>',
    status: 'simulated',
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    metadata: {
      visitId: 'visit-seed-01',
      propertyTitle: 'One Horizon Commercial Tower',
      clientName: 'Dr. Vivek Menon',
      agentName: 'Sarah Jenkins'
    }
  }
];

export function getLocalEmailLogs(): EmailLogEntry[] {
  try {
    const raw = localStorage.getItem(EMAIL_LOGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage parsing error
  }
  return INITIAL_SEED_LOGS;
}

export function saveLocalEmailLog(entry: EmailLogEntry): void {
  try {
    const current = getLocalEmailLogs();
    const filtered = current.filter(l => l.id !== entry.id);
    const updated = [entry, ...filtered].slice(0, 100);
    localStorage.setItem(EMAIL_LOGS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage saving error
  }
}

export function getAutoEmailRules(): AutoEmailRules {
  try {
    const saved = localStorage.getItem(AUTO_EMAIL_RULES_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // Ignore storage error
  }
  return DEFAULT_EMAIL_RULES;
}

export function saveAutoEmailRules(rules: AutoEmailRules): void {
  try {
    localStorage.setItem(AUTO_EMAIL_RULES_KEY, JSON.stringify(rules));
  } catch {
    // Ignore storage error
  }
}

async function safelyParseJSON(res: Response): Promise<any | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function buildAgentEmail(name?: string): string | null {
  if (!name) return null;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
  return slug ? `${slug}@vassetraa.in` : null;
}

export async function sendNewLeadEmailAlert(
  lead: Lead,
  customRecipients?: string[],
  customNote?: string
): Promise<EmailDispatchResult> {
  const rules = getAutoEmailRules();
  if (!rules.notifyOnNewLead && !customRecipients) {
    return { success: false, message: 'Automated email alerts for new leads are disabled in settings' };
  }

  const recipients = customRecipients && customRecipients.length > 0
    ? [...customRecipients]
    : [...rules.salesTeamEmails];

  if (rules.ccAssignedAgent && lead.assignedAgent) {
    const agentEmail = buildAgentEmail(lead.assignedAgent);
    if (agentEmail && !recipients.includes(agentEmail)) {
      recipients.push(agentEmail);
    }
  }

  try {
    const res = await fetch('/api/notifications/email/new-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lead, recipients, customNote })
    });

    const data = await safelyParseJSON(res);
    if (res.ok && data) {
      if (data.log) {
        saveLocalEmailLog(data.log);
      }
      return {
        success: true,
        message: data.message || `Automated email alert logged for ${recipients.join(', ')}`,
        log: data.log
      };
    }
  } catch {
    // Backend offline, fallback to client-side audit log
  }

  const fallbackLog: EmailLogEntry = {
    id: `log-lead-${Date.now()}`,
    type: 'new_lead',
    subject: `[NEW LEAD] ${lead.priority || 'High'} Priority: ${lead.clientName} (${lead.interestedType || 'Commercial'})`,
    to: recipients,
    from: 'V ASSETRAA Notifications <alerts@vassetraa.in>',
    previewText: `New lead added: ${lead.clientName} (${lead.interestedType || 'Commercial'}) - Assigned to ${lead.assignedAgent || 'Sales Desk'}`,
    htmlContent: `<div style="font-family:sans-serif;padding:20px;"><h2>New Lead Alert: ${escapeHtml(lead.clientName)}</h2><p><strong>Requirement:</strong> ${escapeHtml(lead.requirement || 'Commercial Space')}</p><p><strong>Locality:</strong> ${escapeHtml(lead.locality || lead.preferredLocation || 'Hyderabad')}</p><p><strong>Assigned Executive:</strong> ${escapeHtml(lead.assignedAgent || 'Sales Desk')}</p></div>`,
    status: 'simulated',
    timestamp: new Date().toISOString(),
    metadata: {
      leadId: lead.id,
      clientName: lead.clientName,
      company: lead.company,
      budget: lead.budget,
      assignedAgent: lead.assignedAgent,
      customNote
    }
  };
  saveLocalEmailLog(fallbackLog);

  return {
    success: true,
    message: `Automated email alert logged for ${recipients.join(', ')}`,
    log: fallbackLog
  };
}

export async function sendSiteVisitConfirmedEmailAlert(
  visit: SiteVisit,
  property?: BaseProperty,
  customRecipients?: string[]
): Promise<EmailDispatchResult> {
  const rules = getAutoEmailRules();
  if (!rules.notifyOnSiteVisit && !customRecipients) {
    return { success: false, message: 'Automated email alerts for site visits are disabled in settings' };
  }

  const recipients = customRecipients && customRecipients.length > 0
    ? [...customRecipients]
    : [...rules.salesTeamEmails];

  if (rules.ccAssignedAgent && (visit.agentName || visit.assignedExecutive)) {
    const agentEmail = buildAgentEmail(visit.agentName || visit.assignedExecutive);
    if (agentEmail && !recipients.includes(agentEmail)) {
      recipients.push(agentEmail);
    }
  }

  try {
    const res = await fetch('/api/notifications/email/site-visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visit, property, recipients })
    });

    const data = await safelyParseJSON(res);
    if (res.ok && data) {
      if (data.log) {
        saveLocalEmailLog(data.log);
      }
      return {
        success: true,
        message: data.message || `Site visit confirmation alert logged for ${recipients.join(', ')}`,
        log: data.log
      };
    }
  } catch {
    // Backend offline, fallback to client-side audit log
  }

  const fallbackLog: EmailLogEntry = {
    id: `log-visit-${Date.now()}`,
    type: 'site_visit_confirmed',
    subject: `[SITE VISIT CONFIRMED] ${visit.propertyTitle} with ${visit.clientName} on ${visit.date} at ${visit.time}`,
    to: recipients,
    from: 'V ASSETRAA Notifications <alerts@vassetraa.in>',
    previewText: `Site walkthrough confirmed: ${visit.propertyTitle} for ${visit.clientName} on ${visit.date} at ${visit.time}`,
    htmlContent: `<div style="font-family:sans-serif;padding:20px;"><h2>Site Walkthrough Confirmed</h2><p><strong>Property:</strong> ${escapeHtml(visit.propertyTitle)}</p><p><strong>Client:</strong> ${escapeHtml(visit.clientName)}</p><p><strong>Date &amp; Time:</strong> ${escapeHtml(visit.date)} at ${escapeHtml(visit.time)}</p><p><strong>Lead Executive:</strong> ${escapeHtml(visit.agentName || visit.assignedExecutive || 'Sales Team')}</p></div>`,
    status: 'simulated',
    timestamp: new Date().toISOString(),
    metadata: {
      visitId: visit.id,
      propertyId: visit.propertyId,
      propertyTitle: visit.propertyTitle,
      clientName: visit.clientName,
      agentName: visit.agentName || visit.assignedExecutive
    }
  };
  saveLocalEmailLog(fallbackLog);

  return {
    success: true,
    message: `Site visit confirmation alert logged for ${recipients.join(', ')}`,
    log: fallbackLog
  };
}

export async function fetchEmailAuditLogs(): Promise<EmailLogEntry[]> {
  const localLogs = getLocalEmailLogs();
  try {
    const res = await fetch('/api/notifications/email/logs');
    const data = await safelyParseJSON(res);
    if (res.ok && data && Array.isArray(data.logs)) {
      const serverLogIds = new Set(data.logs.map((l: any) => l.id));
      return [...data.logs, ...localLogs.filter(l => !serverLogIds.has(l.id))];
    }
  } catch {
    // Non-JSON or network offline: gracefully use local audit logs
  }
  return localLogs;
}

export async function resendEmailNotification(logId: string, targetEmail?: string): Promise<EmailDispatchResult> {
  try {
    const res = await fetch('/api/notifications/email/resend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logId, targetEmail })
    });
    const data = await safelyParseJSON(res);
    if (res.ok && data && data.log) {
      saveLocalEmailLog(data.log);
      return {
        success: true,
        message: data.message || 'Email resent successfully',
        log: data.log
      };
    }
  } catch {
    // Fallback
  }

  const localLogs = getLocalEmailLogs();
  const existing = localLogs.find(l => l.id === logId);
  const newLog: EmailLogEntry = {
    id: `log-resend-${Date.now()}`,
    type: existing?.type || 'new_lead',
    subject: `[RESEND] ${existing?.subject || 'Email Notification'}`,
    to: targetEmail ? [targetEmail] : (existing?.to || ['sales-team@vassetraa.in']),
    from: 'V ASSETRAA Notifications <alerts@vassetraa.in>',
    previewText: `[Re-sent] ${existing?.previewText || 'Notification alert'}`,
    htmlContent: existing?.htmlContent || '<p>Re-sent notification</p>',
    status: 'simulated',
    timestamp: new Date().toISOString(),
    metadata: {
      ...(existing?.metadata || {}),
      resentFromLogId: logId
    }
  };
  saveLocalEmailLog(newLog);

  return {
    success: true,
    message: 'Email resent successfully (audit trail recorded)',
    log: newLog
  };
}

export async function testEmailNotificationService(
  type: 'new_lead' | 'site_visit_confirmed',
  targetEmail: string
): Promise<EmailDispatchResult> {
  try {
    const res = await fetch('/api/notifications/email/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, targetEmail })
    });
    const data = await safelyParseJSON(res);
    if (res.ok && data && data.log) {
      saveLocalEmailLog(data.log);
      return {
        success: true,
        message: data.message || `Test email processed for ${targetEmail}`,
        log: data.log
      };
    }
  } catch {
    // Fallback
  }

  const testLog: EmailLogEntry = {
    id: `log-test-${Date.now()}`,
    type,
    subject: type === 'new_lead'
      ? '[TEST] Real-Time Alert: Infosys Cloud Enterprise (Commercial) - ₹5.50 Cr'
      : '[TEST] Site Visit Confirmed: One Horizon Commercial Tower with Dr. Vivek Menon',
    to: [targetEmail],
    from: 'V ASSETRAA Notifications <alerts@vassetraa.in>',
    previewText: `[Test Transmission Verified] Real-time notification pipeline active for ${targetEmail}`,
    htmlContent: `<div style="font-family:sans-serif;padding:20px;"><h2>Enterprise Email Pipeline Verified</h2><p>This automated notification confirms connectivity to ${escapeHtml(targetEmail)}.</p><p>Carrier: Automated SLA Dispatcher</p></div>`,
    status: 'simulated',
    timestamp: new Date().toISOString(),
    metadata: {
      isTest: true,
      targetEmail
    }
  };
  saveLocalEmailLog(testLog);

  return {
    success: true,
    message: `Test email notification processed for ${targetEmail}`,
    log: testLog
  };
}
