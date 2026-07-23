import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
        model: 'gemini-3.6-flash',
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
        model: 'gemini-3.6-flash',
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
        model: 'gemini-3.6-flash',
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
