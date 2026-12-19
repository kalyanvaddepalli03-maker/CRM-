import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import {
  sendEmailNotification,
  generateNewLeadEmailTemplate,
  generateSiteVisitEmailTemplate,
  getEmailAuditLogs,
  getEmailLogById
} from './server/emailService';

dotenv.config();

interface MagicBricksWebhookLead {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  requirement: string;
  locality: string;
  city: string;
  budget?: number;
  receivedAt: string;
  rawPayload: Record<string, unknown>;
}

const magicBricksWebhookLeads: MagicBricksWebhookLead[] = [];

function parseJsonSafely(text: string | undefined): Record<string, any> {
  if (!text) return {};
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  const getAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  };

  // API Route: Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Route: AI Description Generator for Real Estate Properties
  app.post('/api/ai/describe', async (req, res) => {
    try {
      const ai = getAI();
      if (!ai) {
        return res.status(503).json({ error: 'AI service is not configured on the server' });
      }

      const { propertyDetails } = req.body || {};
      if (!propertyDetails || typeof propertyDetails !== 'object') {
        return res.status(400).json({ error: 'Valid propertyDetails object is required' });
      }

      const prompt = `You are a high-end commercial and luxury real estate copywriter for top global firms like CBRE, JLL, and Cushman & Wakefield.
      Generate a compelling, executive-grade marketing description and key remarks for the following property specs:
      ${JSON.stringify(propertyDetails, null, 2)}

      Respond in JSON format with two keys:
      1. "description": A detailed, persuasive 2-paragraph description highlighting grade, efficiency, location advantages, and specs.
      2. "remarks": Strategic broker remarks detailing ideal tenant profiles, lock-in terms, and lease advice.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = parseJsonSafely(response.text);
      return res.json(parsed);
    } catch (err: any) {
      console.error('Error generating description:', err);
      return res.status(500).json({ error: 'Failed to generate AI description' });
    }
  });

  // API Route: AI Property-Buyer Smart Matchmaker & Lead Scoring
  app.post('/api/ai/matchmaker', async (req, res) => {
    try {
      const ai = getAI();
      if (!ai) {
        return res.status(503).json({ error: 'AI service is not configured on the server' });
      }

      const { lead, properties } = req.body || {};
      if (!lead || typeof lead !== 'object' || !Array.isArray(properties)) {
        return res.status(400).json({ error: 'Valid lead object and properties array are required' });
      }

      const compactProperties = properties.slice(0, 60).map((p: any) => ({
        id: p.id,
        title: p.title,
        type: p.type,
        city: p.city,
        location: p.location || p.locality,
        price: p.price,
        totalAreaSqFt: p.totalAreaSqFt || p.areaSqFt,
        listingType: p.listingType,
        status: p.status
      }));

      const prompt = `Analyze this buyer/tenant lead and evaluate compatibility against our inventory list:
      Lead: ${JSON.stringify(lead, null, 2)}
      Properties: ${JSON.stringify(compactProperties, null, 2)}

      Return a JSON object containing:
      1. "leadScore": integer 0-100 score based on budget fit, location, and requirement clarity.
      2. "matchReasoning": concise 2-sentence summary of why this lead is hot/warm/cold.
      3. "topMatchingPropertyIds": array of up to 3 best matching property IDs from the list.
      4. "recommendedPitch": 1 paragraph executive talking points for the assigned broker.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = parseJsonSafely(response.text);
      return res.json(parsed);
    } catch (err: any) {
      console.error('Error running matchmaker:', err);
      return res.status(500).json({ error: 'Failed to execute AI matchmaker' });
    }
  });

  // API Route: AI Proposal Drafter
  app.post('/api/ai/proposal', async (req, res) => {
    try {
      const ai = getAI();
      if (!ai) {
        return res.status(503).json({ error: 'AI service is not configured on the server' });
      }

      const { clientName, propertyTitle, propertyType, proposedPrice, specialTerms } = req.body || {};
      if (!clientName || !propertyTitle) {
        return res.status(400).json({ error: 'clientName and propertyTitle are required' });
      }

      const numericPrice = Number(proposedPrice);
      const formattedPrice = Number.isFinite(numericPrice) ? `₹${numericPrice.toLocaleString('en-IN')}` : '₹0';

      const prompt = `Generate a formal real estate transaction proposal cover letter and executive terms summary for:
      Client: ${String(clientName).slice(0, 200)}
      Property: ${String(propertyTitle).slice(0, 200)} (${String(propertyType || 'Commercial').slice(0, 100)})
      Proposed Financial Rate: ${formattedPrice}
      Key Requested Terms: ${String(specialTerms || 'Standard corporate lease terms').slice(0, 1000)}

      Respond in JSON format with keys:
      1. "coverLetter": Formal letter addressed to the client executive team.
      2. "executiveSummary": Bullets summarizing financial yield, escalation, maintenance, and fit-out period.
      3. "nextSteps": Paragraph outlining closing legal procedures and sign-off.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = parseJsonSafely(response.text);
      return res.json(parsed);
    } catch (err: any) {
      console.error('Error generating proposal:', err);
      return res.status(500).json({ error: 'Failed to generate proposal draft' });
    }
  });

  // ==========================================
  // MagicBricks Inbound Webhook Routes
  // ==========================================
  app.post('/api/webhooks/magicbricks/leads', (req, res) => {
    try {
      const body = req.body || {};
      const clientName = String(body.name || body.clientName || body.senderName || 'MagicBricks Prospect').trim().slice(0, 150);
      const phone = String(body.mobile || body.phone || body.contactNumber || '').trim().slice(0, 40);
      const email = String(body.email || body.emailId || '').trim().slice(0, 200);
      const requirement = String(body.requirement || body.message || body.propertyTitle || body.propertyType || 'Property Inquiry').trim().slice(0, 500);
      const locality = String(body.locality || body.location || body.preferredLocation || '').trim().slice(0, 150);
      const city = String(body.city || 'Hyderabad').trim().slice(0, 100);
      const rawBudget = Number(String(body.budget || '').replace(/[^0-9.]/g, ''));

      if (!phone && !email) {
        return res.status(400).json({ error: 'Webhook payload must include a phone number or email address' });
      }

      const leadRecord: MagicBricksWebhookLead = {
        id: `mb-wh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        clientName,
        phone,
        email,
        requirement,
        locality,
        city,
        budget: Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : undefined,
        receivedAt: new Date().toISOString(),
        rawPayload: {
          source: 'MagicBricks',
          id: body.id || body.inquiryId || undefined
        }
      };

      magicBricksWebhookLeads.unshift(leadRecord);
      if (magicBricksWebhookLeads.length > 100) {
        magicBricksWebhookLeads.pop();
      }

      return res.status(201).json({
        success: true,
        message: 'MagicBricks lead captured successfully',
        lead: leadRecord
      });
    } catch (err) {
      console.error('Error processing MagicBricks webhook:', err);
      return res.status(500).json({ error: 'Failed to process MagicBricks webhook payload' });
    }
  });

  app.get('/api/webhooks/magicbricks/leads', (_req, res) => {
    return res.json({
      success: true,
      count: magicBricksWebhookLeads.length,
      leads: magicBricksWebhookLeads
    });
  });

  // ==========================================
  // Automated Email Notification Service Routes
  // ==========================================

  app.post('/api/notifications/email/new-lead', async (req, res) => {
    try {
      const { lead, recipients, customNote } = req.body || {};
      if (!lead || !lead.clientName) {
        return res.status(400).json({ error: 'Valid lead object with clientName is required' });
      }

      const budgetNum = Number(lead.budget);
      const budgetFormatted = Number.isFinite(budgetNum) && budgetNum > 0
        ? `₹${(budgetNum / 10000000).toFixed(2)} Cr`
        : '';
      const subject = `[NEW LEAD] ${lead.priority || 'High'} Priority: ${lead.clientName} (${lead.interestedType || 'Commercial'}) ${budgetFormatted ? `- ${budgetFormatted}` : ''}`;

      const html = generateNewLeadEmailTemplate(lead);

      const log = await sendEmailNotification({
        type: 'new_lead',
        subject,
        recipients,
        html,
        previewText: `New lead added: ${lead.clientName} (${lead.interestedType || 'Real Estate'}) - Assigned to ${lead.assignedAgent || 'Sales Team'}`,
        metadata: {
          leadId: lead.id,
          clientName: lead.clientName,
          company: lead.company,
          budget: Number.isFinite(budgetNum) ? budgetNum : undefined,
          interestedType: lead.interestedType,
          assignedAgent: lead.assignedAgent || lead.assignedExecutive,
          priority: lead.priority,
          source: lead.source,
          customNote
        }
      });

      return res.json({
        success: true,
        message: `Email alert processed for new lead ${lead.clientName}`,
        log
      });
    } catch (err: any) {
      console.error('Error sending new lead email alert:', err);
      return res.status(500).json({ error: 'Failed to dispatch new lead email alert' });
    }
  });

  app.post('/api/notifications/email/site-visit', async (req, res) => {
    try {
      const { visit, recipients, property } = req.body || {};
      if (!visit || !visit.propertyTitle || !visit.clientName) {
        return res.status(400).json({ error: 'Valid visit object with propertyTitle and clientName is required' });
      }

      const subject = `[SITE VISIT CONFIRMED] ${visit.propertyTitle} with ${visit.clientName} on ${visit.date} at ${visit.time}`;

      const html = generateSiteVisitEmailTemplate({
        ...visit,
        propertyAddress: property?.location || property?.district || property?.address,
        propertyType: property?.type
      });

      const log = await sendEmailNotification({
        type: 'site_visit_confirmed',
        subject,
        recipients,
        html,
        previewText: `Site walkthrough confirmed: ${visit.propertyTitle} for ${visit.clientName} on ${visit.date} at ${visit.time}`,
        metadata: {
          visitId: visit.id,
          propertyId: visit.propertyId,
          propertyTitle: visit.propertyTitle,
          clientName: visit.clientName,
          clientPhone: visit.clientPhone,
          agentName: visit.agentName || visit.assignedExecutive,
          date: visit.date,
          time: visit.time,
          status: visit.status
        }
      });

      return res.json({
        success: true,
        message: 'Site visit confirmation alert processed',
        log
      });
    } catch (err: any) {
      console.error('Error sending site visit confirmation email alert:', err);
      return res.status(500).json({ error: 'Failed to dispatch site visit email alert' });
    }
  });

  app.get('/api/notifications/email/logs', (_req, res) => {
    try {
      const logs = getEmailAuditLogs();
      return res.json({
        success: true,
        count: logs.length,
        logs
      });
    } catch {
      return res.status(500).json({ error: 'Failed to retrieve email audit logs' });
    }
  });

  app.post('/api/notifications/email/resend', async (req, res) => {
    try {
      const { logId, targetEmail } = req.body || {};
      if (!logId || typeof logId !== 'string') {
        return res.status(400).json({ error: 'Valid logId is required' });
      }
      const existing = getEmailLogById(logId);
      if (!existing) {
        return res.status(404).json({ error: 'Notification log entry not found' });
      }

      const log = await sendEmailNotification({
        type: existing.type,
        subject: `[RESEND] ${existing.subject}`,
        recipients: targetEmail ? [targetEmail] : existing.to,
        html: existing.htmlContent,
        previewText: `[Re-sent] ${existing.previewText}`,
        metadata: {
          ...existing.metadata,
          resentFromLogId: logId,
          resentAt: new Date().toISOString()
        }
      });

      return res.json({
        success: true,
        message: 'Email alert resent successfully',
        log
      });
    } catch (err: any) {
      console.error('Error resending email:', err);
      return res.status(500).json({ error: 'Failed to resend email' });
    }
  });

  app.post('/api/notifications/email/test', async (req, res) => {
    try {
      const { type = 'new_lead', targetEmail = 'sales-team@vassetraa.in' } = req.body || {};

      let subject = '';
      let html = '';
      let previewText = '';

      if (type === 'site_visit_confirmed') {
        const dummyVisit = {
          id: `visit-test-${Date.now()}`,
          propertyId: 'prop-test',
          propertyTitle: 'One Horizon Commercial Tower (Grade A)',
          clientName: 'Dr. Vivek Menon',
          clientPhone: '+91 98450 88231',
          agentName: 'Sarah Jenkins',
          date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          time: '02:30 PM',
          status: 'Scheduled',
          reminderMinutesBefore: 60,
          feedback: 'Test verification walkthrough scheduled via automated alert pipeline.'
        };
        subject = `[TEST] [SITE VISIT CONFIRMED] ${dummyVisit.propertyTitle} with ${dummyVisit.clientName}`;
        html = generateSiteVisitEmailTemplate(dummyVisit);
        previewText = `[Test Alert] Walkthrough verified for ${dummyVisit.propertyTitle}`;
      } else {
        const dummyLead = {
          id: `lead-test-${Date.now()}`,
          clientName: 'Infosys Cloud Enterprise Division',
          company: 'Infosys BPM Ltd',
          email: 'facilities@infosys.example.com',
          phone: '+91 98765 43210',
          interestedType: 'Commercial',
          budget: 55000000,
          areaRequiredSqFt: 35000,
          preferredLocation: 'HITEC City Phase 2, Hyderabad',
          assignedAgent: 'Sarah Jenkins',
          priority: 'High',
          source: 'Website',
          requirement: 'Requirement for 35,000 sq.ft. plug-and-play Grade A commercial workspace.'
        };
        subject = `[TEST] [NEW LEAD] High Priority: ${dummyLead.clientName} (Commercial) - ₹5.50 Cr`;
        html = generateNewLeadEmailTemplate(dummyLead);
        previewText = `[Test Alert] High priority lead received: ${dummyLead.clientName}`;
      }

      const log = await sendEmailNotification({
        type: type === 'site_visit_confirmed' ? 'site_visit_confirmed' : 'test_alert',
        subject,
        recipients: [String(targetEmail)],
        html,
        previewText,
        metadata: {
          isTest: true,
          requestedAt: new Date().toISOString()
        }
      });

      return res.json({
        success: true,
        message: `Test email notification processed for ${targetEmail}`,
        log
      });
    } catch (err: any) {
      console.error('Error sending test notification:', err);
      return res.status(500).json({ error: 'Failed to dispatch test email alert' });
    }
  });

  // Return JSON 404 for unknown API routes so they never fall through to SPA HTML
  app.all('/api/*', (_req, res) => {
    return res.status(404).json({ error: 'API endpoint not found' });
  });

  // Vite Integration for dev vs prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`V ASSETRAA Real Estate ERP & CRM Server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});
