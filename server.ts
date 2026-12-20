import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import QRCode from 'qrcode';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin for zero-IAM ID token verification
if (getApps().length === 0 && firebaseConfig?.projectId) {
  initializeApp({ projectId: firebaseConfig.projectId });
}

const GEMINI_MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const PLAN_PRICES_INR: Record<string, { monthly: number; yearly: number; label: string }> = {
  plus: { monthly: 49, yearly: 499, label: 'NEETVERSE Plus' },
  pro: { monthly: 99, yearly: 999, label: 'NEETVERSE Pro' },
};

// In-memory processed payment/webhook idempotency guard (supplemented by Firestore records)
const processedPaymentIds = new Set<string>();

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || '';
  const merchantUpiId = process.env.MERCHANT_UPI_ID?.trim() || '';
  const merchantName = process.env.MERCHANT_NAME?.trim() || 'NEETVERSE';

  const razorpayConfigured = Boolean(keyId && keySecret);
  const upiConfigured = Boolean(merchantUpiId && /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9.-]{2,32}$/.test(merchantUpiId));
  const mode = keyId.startsWith('rzp_live_') ? 'live' : keyId.startsWith('rzp_test_') ? 'test' : 'unconfigured';

  const missingKeys: string[] = [];
  if (!keyId) missingKeys.push('RAZORPAY_KEY_ID');
  if (!keySecret) missingKeys.push('RAZORPAY_KEY_SECRET');
  if (!webhookSecret) missingKeys.push('RAZORPAY_WEBHOOK_SECRET');
  if (!merchantUpiId) missingKeys.push('MERCHANT_UPI_ID');

  return {
    keyId,
    keySecret,
    webhookSecret,
    merchantUpiId,
    merchantName,
    razorpayConfigured,
    upiConfigured,
    mode,
    missingKeys,
  };
}

async function verifyBearerToken(req: Request): Promise<{ uid: string; email?: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    const decoded = await getAuth().verifyIdToken(token);
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    return null;
  }
}

function isAllowedImageMime(mime: string): boolean {
  return mime === 'image/png' || mime === 'image/jpeg' || mime === 'image/webp';
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Capture raw body for Razorpay webhook signature verification
app.use(
  express.json({
    limit: '6mb',
    verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
      if (req.originalUrl?.startsWith('/api/payments/webhook')) {
        req.rawBody = Buffer.from(buf);
      }
    },
  }),
);

// ---- Health check ----
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, model: GEMINI_MODEL });
});

// ---- AI NEET Tutor (Server-Side Gemini Interactions API) ----
app.post('/api/gemini/tutor', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Tutor is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as {
    prompt?: unknown;
    language?: unknown;
    mode?: unknown;
    context?: unknown;
    imageBase64?: unknown;
    imageMimeType?: unknown;
  };

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > 4000) {
    res.status(400).json({ error: 'Please enter a valid question (1–4000 characters).' });
    return;
  }

  const language = body.language === 'hinglish' ? 'Hinglish (simple Hindi-English mix written in Latin script)' : 'clear English';
  const mode = typeof body.mode === 'string' ? body.mode : 'doubt';
  const context = typeof body.context === 'string' ? body.context.trim().slice(0, 2000) : '';

  const modeInstructions: Record<string, string> = {
    doubt: 'Answer the student doubt accurately with NCERT Class 11/12 alignment, clear headings, and key exam takeaway.',
    numerical: 'Solve the Physics or Chemistry numerical step-by-step: Given, Formula, Substitution, Unit check, Final Answer.',
    notes: 'Generate structured, high-yield NEET revision notes with bullet points, key formulas, and common trap warnings.',
    eli5: 'Explain the concept like the student is encountering it for the first time, using a crisp everyday analogy before the NCERT term.',
    ncert_line: 'Analyze the NCERT line: state what it means, list 3 high-yield facts, and add 1 practice question with answer.',
    concept_map: 'Organize the topic into a clear text hierarchy showing subtopics, mechanisms, and cross-chapter connections.',
    diagram: 'Explain the biological/scientific diagram components, key labels, directional flow, and NEET exam significance.',
    incorrect: 'Explain why the student answer is incorrect, identify the misconception, and walk through the right NCERT reasoning.',
  };

  const systemInstruction = [
    'You are NEETVERSE AI Tutor, an expert NEET-UG mentor covering Physics, Chemistry, Botany, and Zoology strictly aligned with NCERT Class 11 & 12.',
    `Respond in ${language}.`,
    modeInstructions[mode] || modeInstructions.doubt,
    'Never fabricate official NEET PYQ years. Keep answers concise, structured, accurate, and exam-focused.',
  ].join(' ');

  const fullTextPrompt = context
    ? `Reading / Book Context:\n${context}\n\nStudent Request:\n${prompt}`
    : prompt;

  try {
    let input: string | Array<{ type: 'image'; mime_type: string; data: string } | { type: 'text'; text: string }>;

    if (typeof body.imageBase64 === 'string' && body.imageBase64.length > 0) {
      const mimeType = typeof body.imageMimeType === 'string' ? body.imageMimeType.trim() : '';
      if (!isAllowedImageMime(mimeType)) {
        res.status(400).json({ error: 'Only PNG, JPEG, or WebP question images are supported.' });
        return;
      }
      // Strip optional data URL prefix
      const cleanedBase64 = body.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
      if (cleanedBase64.length > 5_600_000) {
        res.status(400).json({ error: 'Uploaded image is too large. Please keep it under 4 MB.' });
        return;
      }
      input = [
        { type: 'image', mime_type: mimeType, data: cleanedBase64 },
        { type: 'text', text: fullTextPrompt },
      ];
    } else {
      input = fullTextPrompt;
    }

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input,
      system_instruction: systemInstruction,
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'The AI Tutor returned an empty response. Please try again.' });
      return;
    }

    res.json({ answer, model: GEMINI_MODEL });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Gemini AI Tutor.';
    console.error('Gemini tutor error:', message);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
      ? 429
      : message.includes('403') || message.includes('API_KEY_INVALID')
        ? 403
        : 502;
    res.status(status).json({ error: message });
  }
});

// ---- AI MCQ & Flashcard Generator (Structured JSON) ----
app.post('/api/gemini/generate-mcqs', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Question Generator requires GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as {
    topic?: unknown;
    subject?: unknown;
    difficulty?: unknown;
    count?: unknown;
    language?: unknown;
    context?: unknown;
  };

  const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 140) : '';
  const subject = ['Physics', 'Chemistry', 'Botany', 'Zoology'].includes(String(body.subject))
    ? String(body.subject)
    : 'Botany';
  const difficulty = ['Easy', 'Moderate', 'Hard'].includes(String(body.difficulty))
    ? String(body.difficulty)
    : 'Moderate';
  const count = Math.max(1, Math.min(5, Number(body.count) || 3));
  const language = body.language === 'hinglish' ? 'Hinglish explanations' : 'clear English explanations';
  const context = typeof body.context === 'string' ? body.context.trim().slice(0, 1500) : '';

  if (!topic) {
    res.status(400).json({ error: 'Please specify a chapter or topic for question generation.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: [
        `Generate ${count} original NEET-UG ${difficulty}-level practice MCQs for ${subject} on "${topic}".`,
        context ? `Reference excerpt:\n${context}` : '',
        'Include single-correct, assertion-reason, or statement-based variety where appropriate.',
        `Write detailed solutions using ${language}. Do NOT claim these are previous year questions.`,
      ].filter(Boolean).join('\n'),
      system_instruction: 'Return valid JSON strictly matching the requested schema. Every MCQ must have exactly 4 distinct options and a 0-based correctIndex (0-3).',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  prompt: { type: 'string' },
                  questionType: { type: 'string' },
                  options: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  correctIndex: { type: 'integer' },
                  explanation: { type: 'string' },
                },
                required: ['prompt', 'questionType', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{"questions":[]}';
    const parsed = JSON.parse(raw) as {
      questions?: Array<{
        prompt: string;
        questionType: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>;
    };

    const sanitized = (parsed.questions || [])
      .filter((q) => Array.isArray(q.options) && q.options.length === 4)
      .map((q, idx) => ({
        id: `ai_${Date.now()}_${idx}`,
        subject,
        chapter: topic,
        difficulty,
        source: 'AI-Generated',
        questionType: q.questionType || 'Single Correct',
        prompt: String(q.prompt),
        options: q.options.slice(0, 4).map(String),
        correctIndex: Math.max(0, Math.min(3, Math.floor(Number(q.correctIndex) || 0))),
        explanation: String(q.explanation),
      }));

    res.json({ questions: sanitized });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate questions right now.';
    console.error('Gemini MCQ error:', message);
    res.status(502).json({ error: message });
  }
});

// ---- AI Flashcard Generator (Structured JSON) ----
app.post('/api/gemini/generate-flashcards', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Flashcard Generator requires GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as { topic?: unknown; subject?: unknown; context?: unknown };
  const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : '';
  const subject = ['Physics', 'Chemistry', 'Botany', 'Zoology'].includes(String(body.subject))
    ? String(body.subject)
    : 'Botany';
  const context = typeof body.context === 'string' ? body.context.trim().slice(0, 1500) : '';

  if (!topic && !context) {
    res.status(400).json({ error: 'Provide a topic or selected text to generate flashcards.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: `Create 3 high-yield NEET active-recall flashcards for ${subject} (${topic || 'selected excerpt'}). ${context ? `Excerpt: ${context}` : ''}`,
      system_instruction: 'Keep front prompts crisp and answers concise, accurate, and aligned with NCERT.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            flashcards: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  topic: { type: 'string' },
                  front: { type: 'string' },
                  back: { type: 'string' },
                },
                required: ['topic', 'front', 'back'],
              },
            },
          },
          required: ['flashcards'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{"flashcards":[]}') as {
      flashcards?: Array<{ topic: string; front: string; back: string }>;
    };
    res.json({ flashcards: (parsed.flashcards || []).slice(0, 5) });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to generate flashcards right now.';
    res.status(502).json({ error: message });
  }
});

// ---- Payment Gateway Status (Razorpay + UPI QR honest status) ----
app.get('/api/payments/config-status', (_req: Request, res: Response) => {
  const cfg = getRazorpayConfig();
  res.json({
    razorpayConfigured: cfg.razorpayConfigured,
    upiConfigured: cfg.upiConfigured,
    webhookConfigured: Boolean(cfg.webhookSecret),
    mode: cfg.mode,
    keyId: cfg.razorpayConfigured ? cfg.keyId : null,
    merchantName: cfg.merchantName,
    merchantUpiId: cfg.upiConfigured ? cfg.merchantUpiId : null,
    missingKeys: cfg.missingKeys,
    plans: PLAN_PRICES_INR,
  });
});

// ---- Real Dynamic UPI QR Endpoint (only returns QR when genuine merchant UPI ID is configured) ----
app.get('/api/payments/upi-qr', async (req: Request, res: Response) => {
  const cfg = getRazorpayConfig();
  const planId = String(req.query.planId || '');
  const billingCycle = req.query.billingCycle === 'yearly' ? 'yearly' : 'monthly';
  const plan = PLAN_PRICES_INR[planId];

  if (!plan) {
    res.status(400).json({ error: 'Select NEETVERSE Plus (₹49) or Pro (₹99).' });
    return;
  }

  if (!cfg.upiConfigured) {
    res.status(200).json({
      configured: false,
      error: 'No verified merchant UPI ID is configured. Set MERCHANT_UPI_ID in Settings > Secrets to generate a genuine Scan & Pay QR code.',
      missingKeys: cfg.missingKeys,
    });
    return;
  }

  const amount = plan[billingCycle];
  const note = `NEETVERSE ${plan.label} (${billingCycle})`;
  const upiLink = `upi://pay?pa=${encodeURIComponent(cfg.merchantUpiId)}&pn=${encodeURIComponent(cfg.merchantName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;

  try {
    const qrDataUrl = await QRCode.toDataURL(upiLink, {
      width: 280,
      margin: 2,
      color: { dark: '#050811', light: '#ffffff' },
    });
    res.json({
      configured: true,
      merchantName: cfg.merchantName,
      merchantUpiId: cfg.merchantUpiId,
      amount,
      planId,
      billingCycle,
      upiLink,
      qrDataUrl,
      verificationRequired: true,
      note: 'Scanning or sending payment alone never activates Premium until server-side payment confirmation completes.',
    });
  } catch {
    res.status(500).json({ error: 'Failed to generate QR image.' });
  }
});

// ---- Create Razorpay Order (server-side, authenticated) ----
app.post('/api/payments/create-order', async (req: Request, res: Response) => {
  const cfg = getRazorpayConfig();
  if (!cfg.razorpayConfigured) {
    res.status(503).json({
      error: 'Razorpay checkout is waiting for server credentials. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings > Secrets.',
      missingKeys: cfg.missingKeys,
    });
    return;
  }

  const caller = await verifyBearerToken(req);
  if (!caller) {
    res.status(401).json({ error: 'Please sign in with Google before starting checkout.' });
    return;
  }

  const body = req.body as { planId?: unknown; billingCycle?: unknown };
  const planId = String(body.planId || '');
  const billingCycle = body.billingCycle === 'yearly' ? 'yearly' : 'monthly';
  const plan = PLAN_PRICES_INR[planId];
  if (!plan) {
    res.status(400).json({ error: 'Invalid subscription plan selected.' });
    return;
  }

  const amountPaise = plan[billingCycle] * 100;
  const receipt = `nv_${caller.uid.slice(0, 10)}_${Date.now()}`;

  try {
    const authToken = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          uid: caller.uid,
          planId,
          billingCycle,
        },
      }),
    });

    const data = await rzpRes.json() as Record<string, unknown>;
    if (!rzpRes.ok) {
      res.status(502).json({
        error: typeof (data.error as Record<string, unknown> | undefined)?.description === 'string'
          ? String((data.error as Record<string, unknown>).description)
          : 'Razorpay order creation failed.',
      });
      return;
    }

    res.json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId: cfg.keyId,
      planId,
      billingCycle,
      mode: cfg.mode,
    });
  } catch (err) {
    console.error('Razorpay order error:', err);
    res.status(502).json({ error: 'Could not reach Razorpay API.' });
  }
});

// ---- Verify Razorpay Payment Signature (HMAC-SHA256, server-side) ----
app.post('/api/payments/verify', async (req: Request, res: Response) => {
  const cfg = getRazorpayConfig();
  if (!cfg.razorpayConfigured) {
    res.status(503).json({ error: 'Payment verification backend is not configured.' });
    return;
  }

  const caller = await verifyBearerToken(req);
  if (!caller) {
    res.status(401).json({ error: 'Authentication required to verify payment.' });
    return;
  }

  const body = req.body as {
    razorpay_order_id?: unknown;
    razorpay_payment_id?: unknown;
    razorpay_signature?: unknown;
    planId?: unknown;
    billingCycle?: unknown;
  };

  const orderId = typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
  const paymentId = typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
  const signature = typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';
  const planId = String(body.planId || '');
  const billingCycle = body.billingCycle === 'yearly' ? 'yearly' : 'monthly';

  if (!orderId || !paymentId || !signature || !PLAN_PRICES_INR[planId]) {
    res.status(400).json({ error: 'Missing required payment verification fields.' });
    return;
  }

  if (processedPaymentIds.has(paymentId)) {
    res.json({ verified: true, duplicate: true, paymentId, orderId, planId, billingCycle });
    return;
  }

  const expectedHex = crypto
    .createHmac('sha256', cfg.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const receivedBuf = Buffer.from(signature, 'utf8');
  const valid =
    expectedBuf.length === receivedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, receivedBuf);

  if (!valid) {
    res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
    return;
  }

  processedPaymentIds.add(paymentId);
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + (billingCycle === 'yearly' ? 365 : 30));

  res.json({
    verified: true,
    orderId,
    paymentId,
    planId,
    billingCycle,
    amount: PLAN_PRICES_INR[planId][billingCycle],
    verifiedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });
});

// ---- Razorpay Webhook Verification ----
app.post('/api/payments/webhook', (req: Request & { rawBody?: Buffer }, res: Response) => {
  const cfg = getRazorpayConfig();
  if (!cfg.webhookSecret) {
    res.status(503).json({ error: 'RAZORPAY_WEBHOOK_SECRET is not configured.' });
    return;
  }

  const receivedSig = String(req.headers['x-razorpay-signature'] || '');
  const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
  const expectedSig = crypto
    .createHmac('sha256', cfg.webhookSecret)
    .update(rawBody)
    .digest('hex');

  const valid =
    receivedSig.length === expectedSig.length &&
    crypto.timingSafeEqual(Buffer.from(receivedSig), Buffer.from(expectedSig));

  if (!valid) {
    res.status(400).json({ error: 'Invalid webhook signature.' });
    return;
  }

  const event = req.body as { event?: string; payload?: { payment?: { entity?: { id?: string } } } };
  const paymentId = event?.payload?.payment?.entity?.id;
  if (paymentId) {
    if (processedPaymentIds.has(paymentId)) {
      res.json({ received: true, duplicate: true });
      return;
    }
    processedPaymentIds.add(paymentId);
  }

  res.json({ received: true, event: event?.event || 'unknown' });
});

// ---- Mount Vite middleware in dev or serve dist/ in production ----
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NEETVERSE server running on http://localhost:${port}`);
  });
}

void startServer();
