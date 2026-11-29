import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

// Ephemeral fallback signing key when SESSION_SECRET env var is unset
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

// Server-side scrypt hash for first-run preview admin setup when ADMIN_PASSWORD env is unset
let claimedAdminHash: { salt: string; hash: string } | null = null;

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function timingSafeCompareStr(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyClaimedPassword(password: string, stored: { salt: string; hash: string }): boolean {
  const derived = crypto.scryptSync(password, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    if (!timingSafeCompareStr(sig, expectedSig)) return false;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getSelectedModel(): string {
  return process.env.GEMINI_AI_MODEL?.trim() || 'gemini-4-hydrogen';
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: getSelectedModel() });
});

app.get('/api/admin/auth/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim());
  const needsSetup = !envConfigured && claimedAdminHash === null;
  res.json({
    envConfigured,
    needsSetup,
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass || claimedAdminHash !== null) {
    res.status(409).json({ error: 'Admin password is already configured.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Choose a password between 6 and 128 characters.' });
    return;
  }
  claimedAdminHash = hashPassword(password);
  const token = signAdminToken();
  res.json({ token });
});

app.post('/api/admin/auth/login', (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    if (!timingSafeCompareStr(password, envPass)) {
      res.status(401).json({ error: 'Incorrect password' });
      return;
    }
    res.json({ token: signAdminToken() });
    return;
  }
  if (!claimedAdminHash) {
    res.status(409).json({ error: 'Admin password setup required.', needsSetup: true });
    return;
  }
  if (!verifyClaimedPassword(password, claimedAdminHash)) {
    res.status(401).json({ error: 'Incorrect password' });
    return;
  }
  res.json({ token: signAdminToken() });
});

app.get('/api/admin/auth/verify', requireAdminMiddleware, (_req, res) => {
  res.json({ valid: true });
});

app.post('/api/ai/style-advice', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const heightCm = typeof req.body?.heightCm === 'string' ? req.body.heightCm.trim() : '';
    const weightKg = typeof req.body?.weightKg === 'string' ? req.body.weightKg.trim() : '';
    const fitPreference = typeof req.body?.fitPreference === 'string' ? req.body.fitPreference.trim() : '';
    const occasion = typeof req.body?.occasion === 'string' ? req.body.occasion.trim() : '';
    const catalog = Array.isArray(req.body?.catalog) ? req.body.catalog.slice(0, 20) : [];

    if (!question && !heightCm && !occasion) {
      res.status(400).json({ error: 'Please share your styling question or fit measurements.' });
      return;
    }

    const prompt = [
      'Customer Fit & Styling Request (Pakistan Fashion Storefront):',
      question ? `Question: ${question}` : '',
      heightCm ? `Height: ${heightCm} cm` : '',
      weightKg ? `Weight: ${weightKg} kg` : '',
      fitPreference ? `Fit preference: ${fitPreference}` : '',
      occasion ? `Occasion / Weather: ${occasion}` : '',
      `Catalog Items (use exact names, slugs, and PKR prices): ${JSON.stringify(catalog)}`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: getSelectedModel(),
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        systemInstruction:
          'You are a concise, expert Pakistani contemporary streetwear stylist and fit advisor. Give practical size guidance (XS-XXL), layer/color pairing suggestions suitable for Pakistani cities (Lahore, Karachi, Islamabad), and recommend 2-3 matching items from the provided catalog with exact PKR prices. Keep the answer under 180 words with clean short paragraphs or bullet points.',
      },
    });

    res.json({
      advice: response.text || 'Unable to generate styling recommendations right now.',
      model: getSelectedModel(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gemini request failed.';
    const status = message.includes('PERMISSION_DENIED') || message.includes('403') ? 403 : 500;
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/admin-insights', requireAdminMiddleware, async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const promptInput = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const storeSnapshot = req.body?.snapshot ?? {};

    if (!promptInput) {
      res.status(400).json({ error: 'Analysis prompt is required.' });
      return;
    }

    const response = await ai.models.generateContent({
      model: getSelectedModel(),
      contents: `Store Operations Snapshot:\n${JSON.stringify(storeSnapshot)}\n\nOwner Question:\n${promptInput}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        systemInstruction:
          'You are an e-commerce retail operations analyst for a Pakistani Cash-on-Delivery apparel store. Analyze the provided orders, low-stock items, revenue metrics, and city distribution to give 3-4 actionable recommendations in plain English (with exact PKR figures and product names from the snapshot). Keep response under 220 words.',
      },
    });

    res.json({
      analysis: response.text || 'No analysis returned.',
      model: getSelectedModel(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gemini analysis failed.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
