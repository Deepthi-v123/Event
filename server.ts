import { GoogleGenAI } from '@google/genai';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG_ITEMS, POLICIES, formatInr } from './server/catalogData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'guest';
  passwordHash?: string;
  createdAt: string;
}

interface BookingLineItem {
  itemId: string;
  name: string;
  category: 'activity' | 'decoration';
  tier: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitMin: number;
  unitMax: number;
  lineMin: number;
  lineMax: number;
}

interface BookingRecord {
  referenceId: string;
  userId: string;
  createdAt: string;
  status: 'pending_review';
  eventDate: string;
  eventTime: string;
  guestCount: number;
  venueAddress: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  specialRequirements: string;
  items: BookingLineItem[];
  totalMin: number;
  totalMax: number;
  advanceMin: number;
  advanceMax: number;
  teamSummaryText: string;
}

interface SupportTicketRecord {
  ticketId: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
  status: 'open';
}

const usersByEmail = new Map<string, UserRecord>();
const usersById = new Map<string, UserRecord>();
const bookingsStore: BookingRecord[] = [];
const supportTicketsStore: SupportTicketRecord[] = [];

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

function signToken(payload: { sub: string; role: 'customer' | 'guest'; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyToken(token: string): { sub: string; role: 'customer' | 'guest'; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub: string;
      role: 'customer' | 'guest';
      exp: number;
    };
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeUser(user: UserRecord) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

interface AuthedRequest extends Request {
  user?: UserRecord;
}

function extractBearerUser(req: Request): UserRecord | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  return usersById.get(payload.sub) ?? null;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = extractBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in or continue as a guest to proceed.' });
    return;
  }
  req.user = user;
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildTeamSummary(record: Omit<BookingRecord, 'teamSummaryText'>): string {
  const activityLines = record.items
    .filter((i) => i.category === 'activity')
    .map((i) => `  • ${i.name} (${i.variantLabel}) × ${i.quantity} — ${formatInr(i.lineMin)}–${formatInr(i.lineMax)}`);
  const decorLines = record.items
    .filter((i) => i.category === 'decoration')
    .map((i) => `  • ${i.name} (${i.variantLabel}) × ${i.quantity} — ${formatInr(i.lineMin)}–${formatInr(i.lineMax)}`);

  const sections = [
    `RAINBOW EVENTS — BOOKING REQUEST`,
    `Reference ID: ${record.referenceId}`,
    `Submitted: ${new Date(record.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
    ``,
    `EVENT DETAILS`,
    `Date: ${record.eventDate} | Start Time: ${record.eventTime}`,
    `Expected Guests: ${record.guestCount}`,
    `Venue: ${record.venueAddress}`,
    ``,
    `CLIENT CONTACT`,
    `Name: ${record.contactName}`,
    `Phone: ${record.contactPhone}`,
    `Email: ${record.contactEmail}`,
  ];

  if (activityLines.length > 0) {
    sections.push('', 'SELECTED ACTIVITIES', ...activityLines);
  }
  if (decorLines.length > 0) {
    sections.push('', 'SELECTED DECORATIONS', ...decorLines);
  }
  sections.push(
    '',
    `ESTIMATED TOTAL: ${formatInr(record.totalMin)} – ${formatInr(record.totalMax)}`,
    `EST. 30% ADVANCE: ${formatInr(record.advanceMin)} – ${formatInr(record.advanceMax)}`,
  );
  if (record.specialRequirements.trim()) {
    sections.push('', `SPECIAL REQUIREMENTS`, record.specialRequirements.trim());
  }
  sections.push('', 'Note: Final pricing confirmed upon theme review & venue inspection.');
  return sections.join('\n');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildCatalogContext(): string {
  const itemsText = CATALOG_ITEMS.map((item) => {
    const vars = item.variants
      .map((v) => `${v.label} (${formatInr(v.priceMin)}-${formatInr(v.priceMax)})`)
      .join('; ');
    return `- [${item.tier}] ${item.name}: ${formatInr(item.priceMin)}-${formatInr(item.priceMax)} (${item.unitLabel}). Variants: ${vars}. ${item.setupNote}`;
  }).join('\n');

  const polText = POLICIES.map((p) => `- ${p.title}: ${p.summary} ${p.details.join(' ')}`).join('\n');
  return `Catalog:\n${itemsText}\n\nPolicies:\n${polText}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'rainbow-events-api' });
  });

  app.get('/api/catalog', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const tier = typeof req.query.tier === 'string' ? req.query.tier : undefined;
    let items = CATALOG_ITEMS;
    if (category === 'activity' || category === 'decoration') {
      items = items.filter((item) => item.category === category);
    }
    if (tier) {
      items = items.filter((item) => item.tier.toLowerCase() === tier.toLowerCase());
    }
    res.json({
      items,
      policies: POLICIES,
    });
  });

  app.get('/api/policies', (_req, res) => {
    res.json({ policies: POLICIES });
  });

  app.post('/api/auth/register', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (usersByEmail.has(email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const user: UserRecord = {
      id: `usr_${crypto.randomBytes(8).toString('hex')}`,
      name,
      email,
      phone,
      role: 'customer',
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    usersByEmail.set(email, user);
    usersById.set(user.id, user);

    const token = signToken({
      sub: user.id,
      role: user.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please enter both your email address and password.' });
      return;
    }
    const user = usersByEmail.get(email);
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password. You can also register or continue as a guest.' });
      return;
    }

    const token = signToken({
      sub: user.id,
      role: user.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/guest', (_req, res) => {
    const guestId = `gst_${crypto.randomBytes(6).toString('hex')}`;
    const user: UserRecord = {
      id: guestId,
      name: 'Guest Planner',
      email: '',
      phone: '',
      role: 'guest',
      createdAt: new Date().toISOString(),
    };
    usersById.set(guestId, user);
    const token = signToken({
      sub: guestId,
      role: 'guest',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: sanitizeUser(req.user!) });
  });

  app.get('/api/bookings', requireAuth, (req: AuthedRequest, res) => {
    const userBookings = bookingsStore
      .filter((b) => b.userId === req.user!.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    res.json({ bookings: userBookings });
  });

  app.post('/api/bookings', requireAuth, (req: AuthedRequest, res) => {
    const body = req.body ?? {};
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const eventDate = typeof body.eventDate === 'string' ? body.eventDate.trim() : '';
    const eventTime = typeof body.eventTime === 'string' ? body.eventTime.trim() : '';
    const guestCount = Number(body.guestCount);
    const venueAddress = typeof body.venueAddress === 'string' ? body.venueAddress.trim() : '';
    const contactName = typeof body.contactName === 'string' ? body.contactName.trim() : '';
    const contactPhone = typeof body.contactPhone === 'string' ? body.contactPhone.trim() : '';
    const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim() : '';
    const specialRequirements =
      typeof body.specialRequirements === 'string' ? body.specialRequirements.trim().slice(0, 1200) : '';

    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Select at least one activity or decoration before submitting.' });
      return;
    }
    if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      res.status(400).json({ error: 'Please choose a valid event date.' });
      return;
    }
    if (!eventTime) {
      res.status(400).json({ error: 'Please enter the event start time.' });
      return;
    }
    if (!Number.isInteger(guestCount) || guestCount < 5 || guestCount > 2000) {
      res.status(400).json({ error: 'Guest count must be a whole number between 5 and 2,000.' });
      return;
    }
    if (venueAddress.length < 8) {
      res.status(400).json({ error: 'Please provide the full venue address and landmark.' });
      return;
    }
    if (contactName.length < 2) {
      res.status(400).json({ error: 'Please provide a contact name for the event team.' });
      return;
    }
    if (!/^[+\d\s()-]{8,20}$/.test(contactPhone)) {
      res.status(400).json({ error: 'Please provide a valid contact phone number.' });
      return;
    }
    if (!isValidEmail(contactEmail)) {
      res.status(400).json({ error: 'Please provide a valid contact email address.' });
      return;
    }

    const lineItems: BookingLineItem[] = [];
    for (const raw of rawItems) {
      const itemId = typeof raw?.itemId === 'string' ? raw.itemId : '';
      const variantId = typeof raw?.variantId === 'string' ? raw.variantId : '';
      const quantity = Number(raw?.quantity);
      const catalogItem = CATALOG_ITEMS.find((c) => c.id === itemId);
      if (!catalogItem) {
        res.status(400).json({ error: `Unknown catalog item selected: ${itemId}` });
        return;
      }
      const variant = catalogItem.variants.find((v) => v.id === variantId) ?? catalogItem.variants[0];
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        res.status(400).json({ error: `Quantity for ${catalogItem.name} must be between 1 and 20.` });
        return;
      }
      lineItems.push({
        itemId: catalogItem.id,
        name: catalogItem.name,
        category: catalogItem.category,
        tier: catalogItem.tier,
        variantId: variant.id,
        variantLabel: variant.label,
        quantity,
        unitMin: variant.priceMin,
        unitMax: variant.priceMax,
        lineMin: variant.priceMin * quantity,
        lineMax: variant.priceMax * quantity,
      });
    }

    const totalMin = lineItems.reduce((sum, i) => sum + i.lineMin, 0);
    const totalMax = lineItems.reduce((sum, i) => sum + i.lineMax, 0);
    const advanceMin = Math.round(totalMin * 0.3);
    const advanceMax = Math.round(totalMax * 0.3);

    const dateTag = eventDate.replaceAll('-', '').slice(2);
    const randCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const baseRecord: Omit<BookingRecord, 'teamSummaryText'> = {
      referenceId: `RBE-${dateTag}-${randCode}`,
      userId: req.user!.id,
      createdAt: new Date().toISOString(),
      status: 'pending_review',
      eventDate,
      eventTime,
      guestCount,
      venueAddress,
      contactName,
      contactPhone,
      contactEmail,
      specialRequirements,
      items: lineItems,
      totalMin,
      totalMax,
      advanceMin,
      advanceMax,
    };

    const booking: BookingRecord = {
      ...baseRecord,
      teamSummaryText: buildTeamSummary(baseRecord),
    };
    bookingsStore.push(booking);

    res.status(201).json({ booking });
  });

  app.post('/api/support', (req, res) => {
    const authedUser = extractBearerUser(req);
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : 'General Inquiry';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
      return;
    }

    const ticket: SupportTicketRecord = {
      ticketId: `SUP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: authedUser?.id ?? null,
      name,
      email,
      phone,
      topic: topic.slice(0, 80),
      message: message.slice(0, 1500),
      createdAt: new Date().toISOString(),
      status: 'open',
    };
    supportTicketsStore.push(ticket);

    res.status(201).json({
      ticket,
      confirmationMessage: 'Our customer care team has received your inquiry and will reply within 2 business hours.',
    });
  });

  app.post('/api/assistant', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!question || question.length > 600) {
      res.status(400).json({ error: 'Please ask a concise question (1–600 characters).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI assistant key is not configured on this server. You can still browse instant answers or use voice search.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: question,
        system_instruction: `You are the concise, warm, factual event planning assistant for Rainbow Events (India, currency INR ₹). Answer in 2–4 short sentences using ONLY the catalog and policies below. Never invent prices or items not listed.\n\n${buildCatalogContext()}`,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Unable to generate an answer right now.' });
        return;
      }
      res.json({ answer, source: 'gemini' });
    } catch (err) {
      console.error('Assistant API error:', err);
      res.status(502).json({
        error: 'Could not reach the AI assistant right now. Try one of the quick-answer topics below.',
        code: 'AI_UPSTREAM_ERROR',
      });
    }
  });

  // Frontend mounting: Vite middleware in development, static dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rainbow Events server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Rainbow Events server:', err);
  process.exit(1);
});
