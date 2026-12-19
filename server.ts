import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';

const PORT = 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const supabaseUrl = process.env.SUPABASE_URL?.trim() || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

function isValidHttpUrl(value: string): boolean {
  if (!value || value.includes('YOUR_PROJECT_REF')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const isServerSupabaseReady =
  isValidHttpUrl(supabaseUrl) &&
  serviceRoleKey.length > 20 &&
  !serviceRoleKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY');

const adminSupabase = isServerSupabaseReady
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

// Simple in-memory IP rate limit for contact submissions (5 requests / 10 min)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(ipKey) ?? [];
  const active = existing.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (active.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ipKey, active);
    return true;
  }
  active.push(now);
  rateBuckets.set(ipKey, active);
  return false;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      databasePersistenceReady: isServerSupabaseReady,
    });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';

    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 24);

    if (isRateLimited(ipHash)) {
      res.status(429).json({
        error: 'Too many inquiries submitted recently. Please wait a few minutes before retrying.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const name = sanitizeText(body.name, 120);
    const email = sanitizeText(body.email, 254);
    const subject = sanitizeText(body.subject, 200);
    const scope = sanitizeText(body.scope, 60) || 'General';
    const message = sanitizeText(body.message, 5000);

    if (name.length < 2) {
      res.status(400).json({ error: 'Name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (subject.length < 3) {
      res.status(400).json({ error: 'Subject must be at least 3 characters.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Message must be at least 10 characters.' });
      return;
    }

    let persisted = false;

    if (adminSupabase) {
      const { error: dbError } = await adminSupabase.from('contact_submissions').insert({
        name,
        email,
        subject,
        scope,
        message,
        ip_hash: ipHash,
        status: 'new',
      });

      if (dbError) {
        res.status(500).json({
          error: 'Unable to record inquiry right now. Please email directly.',
        });
        return;
      }
      persisted = true;
    }

    res.status(200).json({
      ok: true,
      persisted,
      message: persisted
        ? 'Your inquiry was securely recorded in Supabase.'
        : 'Your inquiry passed server validation. Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment secrets to persist submissions.',
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
