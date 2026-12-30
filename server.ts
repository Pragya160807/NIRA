import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// In-memory cache for free Open-Meteo rainfall requests (30 min TTL)
interface CacheEntry {
  expiresAt: number;
  payload: unknown;
}
const rainfallCache = new Map<string, CacheEntry>();
const RAINFALL_TTL_MS = 30 * 60 * 1000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      openMeteoEnabled: true,
    });
  });

  // Real free public API integration: Open-Meteo past 30 days & 7-day precipitation forecast
  app.get('/api/rainfall', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 5 || lat > 39 || lng < 66 || lng > 99) {
      res.status(400).json({
        status: 'error',
        message: 'Valid coordinates within India (lat 5-39, lng 66-99) are required.',
      });
      return;
    }

    const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
    const cached = rainfallCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ ...(cached.payload as Record<string, unknown>), cached: true });
      return;
    }

    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}` +
        `&current=temperature_2m,relative_humidity_2m,precipitation,rain` +
        `&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max` +
        `&past_days=30&forecast_days=7&timezone=Asia%2FKolkata`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const upstream = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (!upstream.ok) {
        throw new Error(`Open-Meteo returned HTTP ${upstream.status}`);
      }

      const data = (await upstream.json()) as {
        current?: {
          time?: string;
          temperature_2m?: number;
          relative_humidity_2m?: number;
          precipitation?: number;
          rain?: number;
        };
        daily?: {
          time?: string[];
          precipitation_sum?: Array<number | null>;
          precipitation_probability_max?: Array<number | null>;
          temperature_2m_max?: Array<number | null>;
        };
      };

      const times = data.daily?.time ?? [];
      const precip = data.daily?.precipitation_sum ?? [];
      const probs = data.daily?.precipitation_probability_max ?? [];
      const temps = data.daily?.temperature_2m_max ?? [];

      const dailyPoints = times.map((date, idx) => ({
        date,
        precipitationMm: Number((precip[idx] ?? 0).toFixed(1)),
        probabilityPct: probs[idx] ?? null,
        maxTempC: temps[idx] !== null && temps[idx] !== undefined ? Number(Number(temps[idx]).toFixed(1)) : null,
      }));

      const todayIso = data.current?.time?.slice(0, 10) ?? new Date().toISOString().slice(0, 10);
      const past30 = dailyPoints.filter((d) => d.date <= todayIso).slice(-30);
      const forecast7 = dailyPoints.filter((d) => d.date > todayIso).slice(0, 7);
      const past30TotalMm = Number(
        past30.reduce((sum, d) => sum + d.precipitationMm, 0).toFixed(1)
      );
      const rainyDaysPast30 = past30.filter((d) => d.precipitationMm >= 1).length;

      const payload = {
        status: 'live',
        source: 'Open-Meteo Public Weather API',
        sourceUrl: 'https://open-meteo.com/',
        resolution: 'Approx. 9–11 km gridded model',
        fetchedAt: new Date().toISOString(),
        coordinates: { lat: Number(lat.toFixed(3)), lng: Number(lng.toFixed(3)) },
        current: {
          observedAt: data.current?.time ?? null,
          temperatureC: data.current?.temperature_2m ?? null,
          humidityPct: data.current?.relative_humidity_2m ?? null,
          precipitationMm: data.current?.precipitation ?? 0,
        },
        past30TotalMm,
        rainyDaysPast30,
        past30Days: past30,
        forecast7Days: forecast7,
        cached: false,
      };

      rainfallCache.set(cacheKey, { expiresAt: Date.now() + RAINFALL_TTL_MS, payload });
      res.json(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not reach Open-Meteo service';
      res.status(502).json({
        status: 'unavailable',
        source: 'Open-Meteo Public Weather API',
        message: `Live weather data is temporarily unavailable (${message}). Showing reference demonstration data instead.`,
      });
    }
  });

  // Grounded Gemini explanation route: explains ONLY validated rule-based findings in simple language
  app.post('/api/explain', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini explanation service is not configured. Using NIRA rule-based plain-language summary.',
      });
      return;
    }

    const { locationName, language, facts } = req.body as {
      locationName?: string;
      language?: 'en' | 'hi';
      facts?: Record<string, unknown>;
    };

    if (!locationName || typeof locationName !== 'string' || !facts || typeof facts !== 'object') {
      res.status(400).json({ error: 'Location name and validated facts object are required.' });
      return;
    }

    const langLabel = language === 'hi' ? 'simple everyday Hindi (Devanagari script)' : 'simple everyday English';

    const systemInstruction =
      `You are NIRA's plain-language water explainer for ordinary citizens, farmers, and Gram Panchayat leaders in India. ` +
      `Write in ${langLabel}. ` +
      `Strict rules:\n` +
      `1. Use ONLY the facts provided in the user JSON. Never invent groundwater levels, rainfall figures, water savings percentages, engineering designs, costs, or government approvals.\n` +
      `2. Explicitly mention that reference data represents district-level context, not exact village borewell readings.\n` +
      `3. Explain in 3 short, calm, readable paragraphs: (a) what the main water situation looks like, (b) why it happens, and (c) what practical starting focus makes sense. No markdown headings or bullet jargon.\n` +
      `4. Never promise guaranteed water recovery or exact savings.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: JSON.stringify({ locationName, facts }),
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'No explanation text returned. Please try again.' });
        return;
      }

      res.json({
        explanation: text,
        groundedOn: 'Rule-based water indicators',
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream explanation request failed';
      res.status(502).json({
        error: `Could not generate simplified summary right now (${message}).`,
      });
    }
  });

  // Grounded Gemini AI Water Action Planner: turns district data + user situation into concrete prioritized steps
  app.post('/api/plan', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'NIRA AI planner is not configured right now. Please use the tailored recommendations below.',
      });
      return;
    }

    const {
      locationName,
      language,
      rolePreset,
      budgetTier,
      situation,
      waterContext,
      baselineSolutions,
    } = req.body as {
      locationName?: string;
      language?: 'en' | 'hi';
      rolePreset?: string;
      budgetTier?: string;
      situation?: string;
      waterContext?: Record<string, unknown>;
      baselineSolutions?: string[];
    };

    if (!locationName || typeof locationName !== 'string' || !waterContext || typeof waterContext !== 'object') {
      res.status(400).json({ error: 'Location name and district water context are required.' });
      return;
    }

    const cleanSituation =
      typeof situation === 'string' && situation.trim().length > 0
        ? situation.trim().slice(0, 600)
        : 'Practical local water conservation and year-round water security.';
    const cleanRole = typeof rolePreset === 'string' ? rolePreset.slice(0, 60) : 'community';
    const cleanBudget = typeof budgetTier === 'string' ? budgetTier.slice(0, 40) : 'low';
    const langLabel =
      language === 'hi'
        ? 'natural, clear, everyday Hindi (Devanagari script)'
        : 'natural, clear, practical English';

    const systemInstruction =
      `You are NIRA, an expert Indian watershed & water-planning advisor helping farmers, households, Gram Panchayats, and local communities turn local water data into the BEST possible practical action plan.\n` +
      `Write all JSON string values in ${langLabel} (keep the enum value for "phase" strictly in English: "this_week", "before_monsoon", or "long_term").\n` +
      `Rules for making truly great solutions:\n` +
      `1. Tailor EVERY step specifically to the district's geology, terrain, rainfall pattern, monsoon share, groundwater stress, dominant crops, and nearby surface water bodies in waterContext—never give generic copy-paste advice.\n` +
      `2. Address the user's exact role (${cleanRole}), budget tier (${cleanBudget}), and stated situation directly.\n` +
      `3. Produce 5 crisp, high-value steps ordered logically from quickest/cheapest win ("this_week") to seasonal preparation ("before_monsoon") to lasting resilience ("long_term").\n` +
      `4. In each step's "action", give concrete how-to guidance (materials, timing, what to check, or who to meet) that an ordinary person can actually act on.\n` +
      `5. Mention realistic qualitative cost tiers (never fabricate exact guaranteed rupees saved or claim water table will definitely rise).\n` +
      `6. Flag honestly in "whenToAskExpert" where civil/hydrogeology assessment or Gram Panchayat / government permission is needed (e.g., check dams, deep recharge shafts, shared pond work).\n` +
      `7. Keep every field concise, warm, encouraging, and crystal clear.`;

    const planSchema = {
      type: 'object',
      properties: {
        planTitle: { type: 'string', description: 'Short inspiring title for this tailored plan.' },
        strategySummary: {
          type: 'string',
          description: '2-3 sentence summary explaining the core strategy matched to this district and user.',
        },
        priorityOrder: {
          type: 'array',
          description: '4 to 6 concrete prioritized actions ordered from immediate to long-term.',
          items: {
            type: 'object',
            properties: {
              phase: {
                type: 'string',
                enum: ['this_week', 'before_monsoon', 'long_term'],
              },
              title: { type: 'string' },
              action: { type: 'string', description: 'Concrete practical steps to execute this action.' },
              whyItFits: { type: 'string', description: 'Why this matches the local rainfall/soil/stress and user situation.' },
              costTier: { type: 'string', description: 'Simple cost description such as Free / Minimal / Low / Medium / Panchayat-funded.' },
              whoDoesIt: { type: 'string', description: 'Who leads this action.' },
              impactTip: { type: 'string', description: 'One practical tip to maximize real-world effectiveness or maintenance.' },
            },
            required: ['phase', 'title', 'action', 'whyItFits', 'costTier', 'whoDoesIt', 'impactTip'],
          },
        },
        watchout: {
          type: 'string',
          description: 'One crucial district-specific mistake or risk to avoid.',
        },
        whenToAskExpert: {
          type: 'string',
          description: 'Honest note on which steps require local engineering checks or Gram Panchayat approval.',
        },
      },
      required: ['planTitle', 'strategySummary', 'priorityOrder', 'watchout', 'whenToAskExpert'],
    };

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: JSON.stringify({
          locationName,
          rolePreset: cleanRole,
          budgetTier: cleanBudget,
          userSituation: cleanSituation,
          waterContext,
          referenceSolutions: Array.isArray(baselineSolutions) ? baselineSolutions.slice(0, 8) : [],
        }),
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'medium' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: planSchema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'NIRA did not return a plan. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        planTitle: string;
        strategySummary: string;
        priorityOrder: Array<{
          phase: 'this_week' | 'before_monsoon' | 'long_term';
          title: string;
          action: string;
          whyItFits: string;
          costTier: string;
          whoDoesIt: string;
          impactTip: string;
        }>;
        watchout: string;
        whenToAskExpert: string;
      };

      res.json({
        ...parsed,
        generatedAt: new Date().toISOString(),
        situationPrompt: cleanSituation,
        rolePreset: cleanRole,
        budgetTier: cleanBudget,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream planning request failed';
      res.status(502).json({
        error: `Could not create custom plan right now (${message}).`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NIRA server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start NIRA server:', err);
  process.exit(1);
});
