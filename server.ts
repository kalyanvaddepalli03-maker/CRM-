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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily/safely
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
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Route: AI Description Generator for Real Estate Properties
  app.post('/api/ai/describe', async (req, res) => {
    try {
      const ai = getAI();
      if (!ai) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is missing on server' });
      }

      const { propertyDetails } = req.body;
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

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (err: any) {
      console.error('Error generating description:', err);
      return res.status(500).json({ error: err?.message || 'Failed to generate AI description' });
    }
  });

  // API Route: AI Property-Buyer Smart Matchmaker & Lead Scoring
  app.post('/api/ai/matchmaker', async (req, res) => {
    try {
      const ai = getAI();
      if (!ai) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is missing on server' });
      }

      const { lead, properties } = req.body;
      const prompt = `Analyze this buyer/tenant lead and evaluate compatibility against our inventory list:
      Lead: ${JSON.stringify(lead, null, 2)}
      Properties: ${JSON.stringify(properties, null, 2)}
      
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

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (err: any) {
      console.error('Error running matchmaker:', err);
      return res.status(500).json({ error: err?.message || 'Failed to execute AI matchmaker' });
    }
  });

  // API Route: AI Proposal Drafter
  app.post('/api/ai/proposal', async (req, res) => {
    try {
      const ai = getAI();
      if (!ai) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is missing on server' });
      }

      const { clientName, propertyTitle, propertyType, proposedPrice, specialTerms } = req.body;
      const prompt = `Generate a formal real estate transaction proposal cover letter and executive terms summary for:
      Client: ${clientName}
      Property: ${propertyTitle} (${propertyType})
      Proposed Financial Rate: $${proposedPrice}
      Key Requested Terms: ${specialTerms}
      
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

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (err: any) {
      console.error('Error generating proposal:', err);
      return res.status(500).json({ error: err?.message || 'Failed to generate proposal draft' });
    }
  });

  // ==========================================
  // Automated Email Notification Service Routes
  // ==========================================

  // 1. Send New Lead Email Alert
  app.post('/api/notifications/email/new-lead', async (req, res) => {
    try {
      const { lead, recipients, customNote } = req.body;
      if (!lead || !lead.clientName) {
        return res.status(400).json({ error: 'Valid lead object is required' });
      }

      const budgetFormatted = lead.budget ? `₹${(lead.budget / 10000000).toFixed(2)} Cr` : '';
      const subject = `🔥 [NEW LEAD] ${lead.priority || 'High'} Priority: ${lead.clientName} (${lead.interestedType || 'Commercial'}) ${budgetFormatted ? `- ${budgetFormatted}` : ''}`;
      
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
          budget: lead.budget,
          interestedType: lead.interestedType,
          assignedAgent: lead.assignedAgent || lead.assignedExecutive,
          priority: lead.priority,
          source: lead.source,
          customNote
        }
      });

      return res.json({
        success: true,
        message: `Email alert dispatched to sales team for new lead ${lead.clientName}`,
        log
      });
    } catch (err: any) {
      console.error('Error sending new lead email alert:', err);
      return res.status(500).json({ error: err?.message || 'Failed to dispatch new lead email alert' });
    }
  });

  // 2. Send Confirmed Site Visit Email Alert
  app.post('/api/notifications/email/site-visit', async (req, res) => {
    try {
      const { visit, recipients, property } = req.body;
      if (!visit || !visit.propertyTitle || !visit.clientName) {
        return res.status(400).json({ error: 'Valid visit object with propertyTitle and clientName is required' });
      }

      const subject = `📍 [SITE VISIT CONFIRMED] ${visit.propertyTitle} with ${visit.clientName} on ${visit.date} at ${visit.time}`;
      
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
        message: `Site visit confirmation alert dispatched to sales team & executive`,
        log
      });
    } catch (err: any) {
      console.error('Error sending site visit confirmation email alert:', err);
      return res.status(500).json({ error: err?.message || 'Failed to dispatch site visit email alert' });
    }
  });

  // 3. Get Email Notification Audit Logs
  app.get('/api/notifications/email/logs', (req, res) => {
    try {
      const logs = getEmailAuditLogs();
      return res.json({
        success: true,
        count: logs.length,
        logs
      });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to retrieve email audit logs' });
    }
  });

  // 4. Resend / Re-trigger an existing notification email
  app.post('/api/notifications/email/resend', async (req, res) => {
    try {
      const { logId, targetEmail } = req.body;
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
        message: `Email alert resent successfully`,
        log
      });
    } catch (err: any) {
      console.error('Error resending email:', err);
      return res.status(500).json({ error: err?.message || 'Failed to resend email' });
    }
  });

  // 5. Test Email Notification Dispatch Pipeline
  app.post('/api/notifications/email/test', async (req, res) => {
    try {
      const { type = 'new_lead', targetEmail = 'sales-team@vassetra.com' } = req.body;
      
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
        subject = `[TEST] 📍 [SITE VISIT CONFIRMED] ${dummyVisit.propertyTitle} with ${dummyVisit.clientName}`;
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
        subject = `[TEST] 🔥 [NEW LEAD] High Priority: ${dummyLead.clientName} (Commercial) - ₹5.50 Cr`;
        html = generateNewLeadEmailTemplate(dummyLead);
        previewText = `[Test Alert] High priority lead received: ${dummyLead.clientName}`;
      }

      const log = await sendEmailNotification({
        type: type as any,
        subject,
        recipients: [targetEmail],
        html,
        previewText,
        metadata: {
          isTest: true,
          requestedAt: new Date().toISOString()
        }
      });

      return res.json({
        success: true,
        message: `Test email notification dispatched to ${targetEmail}`,
        log
      });
    } catch (err: any) {
      console.error('Error sending test notification:', err);
      return res.status(500).json({ error: err?.message || 'Failed to dispatch test email alert' });
    }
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
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Enterprise Real Estate ERP & CRM Server listening on port ${PORT}`);
  });
}

startServer();
