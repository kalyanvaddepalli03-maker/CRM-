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

// Local storage key for custom sales team email distribution list
const SALES_EMAIL_LIST_KEY = 'vassetraa_sales_email_recipients';
const AUTO_EMAIL_RULES_KEY = 'vassetraa_auto_email_rules';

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
  salesTeamEmails: ['sales-team@vassetraa.com', 'leads-desk@vassetraa.com']
};

export function getAutoEmailRules(): AutoEmailRules {
  try {
    const saved = localStorage.getItem(AUTO_EMAIL_RULES_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error reading email rules from storage', e);
  }
  return DEFAULT_EMAIL_RULES;
}

export function saveAutoEmailRules(rules: AutoEmailRules): void {
  try {
    localStorage.setItem(AUTO_EMAIL_RULES_KEY, JSON.stringify(rules));
  } catch (e) {
    console.error('Error saving email rules', e);
  }
}

/**
 * Dispatches an automated email alert whenever a new lead is added to the CRM pipeline.
 */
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
    ? customRecipients
    : [...rules.salesTeamEmails];

  // Optionally CC the assigned agent if they have an email configured
  if (rules.ccAssignedAgent && lead.assignedAgent) {
    const agentEmail = lead.assignedAgent.toLowerCase().replace(/\s+/g, '.') + '@vassetraa.com';
    if (!recipients.includes(agentEmail)) {
      recipients.push(agentEmail);
    }
  }

  try {
    const res = await fetch('/api/notifications/email/new-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lead,
        recipients,
        customNote
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Server failed to dispatch email alert');
    }

    return {
      success: true,
      message: data.message || `Automated email alert dispatched to ${recipients.join(', ')}`,
      log: data.log
    };
  } catch (err: any) {
    console.error('sendNewLeadEmailAlert error:', err);
    return {
      success: false,
      message: 'Failed to send automated email alert',
      error: err.message
    };
  }
}

/**
 * Dispatches an automated email alert whenever a site visit / property walkthrough is confirmed.
 */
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
    ? customRecipients
    : [...rules.salesTeamEmails];

  if (rules.ccAssignedAgent && (visit.agentName || visit.assignedExecutive)) {
    const agentName = visit.agentName || visit.assignedExecutive || '';
    const agentEmail = agentName.toLowerCase().replace(/\s+/g, '.') + '@vassetraa.com';
    if (!recipients.includes(agentEmail)) {
      recipients.push(agentEmail);
    }
  }

  try {
    const res = await fetch('/api/notifications/email/site-visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visit,
        property,
        recipients
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Server failed to dispatch site visit email alert');
    }

    return {
      success: true,
      message: data.message || `Site visit confirmation alert dispatched to ${recipients.join(', ')}`,
      log: data.log
    };
  } catch (err: any) {
    console.error('sendSiteVisitConfirmedEmailAlert error:', err);
    return {
      success: false,
      message: 'Failed to dispatch site visit confirmation email alert',
      error: err.message
    };
  }
}

/**
 * Fetches the historical log of automated email dispatches from the server.
 */
export async function fetchEmailAuditLogs(): Promise<EmailLogEntry[]> {
  try {
    const res = await fetch('/api/notifications/email/logs');
    if (!res.ok) throw new Error('Failed to fetch email logs');
    const data = await res.json();
    return data.logs || [];
  } catch (err) {
    console.error('fetchEmailAuditLogs error:', err);
    return [];
  }
}

/**
 * Resends a previously logged notification email.
 */
export async function resendEmailNotification(logId: string, targetEmail?: string): Promise<EmailDispatchResult> {
  try {
    const res = await fetch('/api/notifications/email/resend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logId, targetEmail })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to resend');
    return {
      success: true,
      message: data.message || 'Email resent successfully',
      log: data.log
    };
  } catch (err: any) {
    return {
      success: false,
      message: 'Failed to resend email',
      error: err.message
    };
  }
}

/**
 * Triggers a live test email alert to verify notification transmission.
 */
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
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Test email dispatch failed');
    return {
      success: true,
      message: data.message || `Test email dispatched to ${targetEmail}`,
      log: data.log
    };
  } catch (err: any) {
    return {
      success: false,
      message: 'Failed to send test email',
      error: err.message
    };
  }
}
