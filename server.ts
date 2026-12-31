import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import {
  buildHuckSystemInstruction,
  formatHuckInput,
  getThinkingLevelForStyle,
  HUCK_DEFAULT_VOICE,
  HUCK_MAX_AUDIO_BASE64_LENGTH,
  HUCK_MAX_MESSAGE_LENGTH,
  HUCK_MAX_MESSAGES,
  HUCK_MAX_SPEECH_LENGTH,
  HUCK_VOICES,
  normalizeAudioMimeType,
  toSpeakableText,
  type HuckFocusMode,
  type HuckPageContext,
  type HuckTeachingStyle,
  type HuckVoiceName,
} from './src/lib/huckConfig.ts';

const PORT = 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function stripOuterQuotes(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function isValidHttpUrl(value: string): boolean {
  if (!value || value.includes('YOUR_PROJECT_REF')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeSupabaseUrl(raw: string): string {
  const cleaned = stripOuterQuotes(raw);
  if (!isValidHttpUrl(cleaned)) return '';
  try {
    // Strip any appended path (e.g. /rest/v1/) that triggers PostgREST PGRST125
    return new URL(cleaned).origin;
  } catch {
    return '';
  }
}

const rawSupabaseUrl = stripOuterQuotes(process.env.SUPABASE_URL);
const supabaseUrl = normalizeSupabaseUrl(rawSupabaseUrl);
const serviceRoleKey = stripOuterQuotes(process.env.SUPABASE_SERVICE_ROLE_KEY);
const resendApiKey = stripOuterQuotes(process.env.RESEND_API_KEY);
const contactToEmail = stripOuterQuotes(process.env.CONTACT_TO_EMAIL) || 'karlbalaton10@gmail.com';
const contactFromEmail =
  stripOuterQuotes(process.env.CONTACT_FROM_EMAIL) || 'Portfolio Inquiry <onboarding@resend.dev>';

const geminiApiKeyGlobal = stripOuterQuotes(process.env.GEMINI_API_KEY);
const huckAi =
  geminiApiKeyGlobal && geminiApiKeyGlobal !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: geminiApiKeyGlobal,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;
const audioAi =
  geminiApiKeyGlobal && geminiApiKeyGlobal !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: geminiApiKeyGlobal,
        apiVersion: 'v1beta',
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

const isServerSupabaseReady =
  Boolean(supabaseUrl) &&
  serviceRoleKey.length > 20 &&
  !serviceRoleKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY');

function detectSupabaseKeyRole(key: string): 'service_role' | 'anon' | 'secret' | 'publishable' | 'unknown' | 'not_configured' {
  if (!key || key.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY')) return 'not_configured';
  if (key.startsWith('sb_secret_')) return 'secret';
  if (key.startsWith('sb_publishable_')) return 'publishable';
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { role?: string };
      if (payload.role === 'service_role') return 'service_role';
      if (payload.role === 'anon') return 'anon';
    } catch {
      return 'unknown';
    }
  }
  return 'unknown';
}

const supabaseKeyRole = detectSupabaseKeyRole(serviceRoleKey);

function fetchWithTimeout(
  input: URL | RequestInfo,
  init?: RequestInit
): Promise<globalThis.Response> {
  const timeoutSignal = AbortSignal.timeout(8000);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeoutSignal]) : timeoutSignal;
  return fetch(input, { ...init, signal });
}

function isNetworkFailure(message: string, details?: string | null): boolean {
  const combined = `${message} ${details ?? ''}`.toLowerCase();
  return (
    combined.includes('fetch failed') ||
    combined.includes('request was cancelled') ||
    combined.includes('enotfound') ||
    combined.includes('econnrefused') ||
    combined.includes('timeout') ||
    combined.includes('aborted')
  );
}

const adminSupabase = isServerSupabaseReady
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: fetchWithTimeout,
      },
    })
  : null;

const isEmailReady =
  resendApiKey.length > 10 &&
  !resendApiKey.includes('YOUR_RESEND_API_KEY') &&
  /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(contactToEmail);

let cachedDbProbe: { status: 'not_configured' | 'reachable' | 'unreachable'; checkedAt: number } | null = null;
async function probeSupabaseHost(): Promise<'not_configured' | 'reachable' | 'unreachable'> {
  if (!isServerSupabaseReady) return 'not_configured';
  if (cachedDbProbe && Date.now() - cachedDbProbe.checkedAt < 60_000) {
    return cachedDbProbe.status;
  }
  try {
    const restUrl = new URL('/rest/v1/', supabaseUrl);
    await fetchWithTimeout(restUrl, { method: 'HEAD' });
    cachedDbProbe = { status: 'reachable', checkedAt: Date.now() };
  } catch {
    cachedDbProbe = { status: 'unreachable', checkedAt: Date.now() };
  }
  return cachedDbProbe.status;
}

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

// Separate per-IP rate limit for Huck AI chat (150 requests / 5 min)
const HUCK_RATE_WINDOW_MS = 5 * 60 * 1000;
const HUCK_RATE_MAX_REQUESTS = 150;
const huckRateBuckets = new Map<string, number[]>();

function formatWaitLabel(minutes: number): string {
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

function checkHuckRateLimit(ipKey: string): {
  limited: boolean;
  retryAfterSec: number;
  retryMinutes: number;
} {
  const now = Date.now();
  if (huckRateBuckets.size > 200) {
    for (const [bucketKey, timestamps] of huckRateBuckets) {
      const fresh = timestamps.filter((ts) => now - ts < HUCK_RATE_WINDOW_MS);
      if (fresh.length === 0) huckRateBuckets.delete(bucketKey);
      else huckRateBuckets.set(bucketKey, fresh);
    }
  }
  const active = (huckRateBuckets.get(ipKey) ?? []).filter((ts) => now - ts < HUCK_RATE_WINDOW_MS);
  if (active.length >= HUCK_RATE_MAX_REQUESTS) {
    huckRateBuckets.set(ipKey, active);
    const oldest = Math.min(...active);
    const retryAfterSec = Math.max(1, Math.ceil((HUCK_RATE_WINDOW_MS - (now - oldest)) / 1000));
    const retryMinutes = Math.max(1, Math.ceil(retryAfterSec / 60));
    return { limited: true, retryAfterSec, retryMinutes };
  }
  active.push(now);
  huckRateBuckets.set(ipKey, active);
  return { limited: false, retryAfterSec: 0, retryMinutes: 0 };
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendResendEmail(payload: {
  name: string;
  email: string;
  subject: string;
  scope: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  const safeSubject = stripHeaderBreaks(`[Portfolio Inquiry] ${payload.subject}`);
  const plainText = [
    `New portfolio inquiry`,
    ``,
    `From: ${payload.name} <${payload.email}>`,
    `Topic & Timeline: ${payload.scope}`,
    `Subject: ${payload.subject}`,
    ``,
    payload.message,
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #16233b; line-height: 1.55;">
      <h2 style="margin: 0 0 12px;">New Portfolio Inquiry</h2>
      <p style="margin: 4px 0;"><strong>From:</strong> ${escapeHtml(payload.name)} (&lt;${escapeHtml(payload.email)}&gt;)</p>
      <p style="margin: 4px 0;"><strong>Topic &amp; Timeline:</strong> ${escapeHtml(payload.scope)}</p>
      <p style="margin: 4px 0 16px;"><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
      <div style="padding: 14px 16px; background: #f6f4ef; border: 1px solid #e2ddd2; border-radius: 10px; white-space: pre-wrap;">${escapeHtml(payload.message)}</div>
    </div>
  `;

  try {
    const response = await fetchWithTimeout('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: contactFromEmail,
        to: [contactToEmail],
        reply_to: payload.email,
        subject: safeSubject,
        text: plainText,
        html,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      if (
        response.status === 403 &&
        errBody.includes('only send testing emails to your own email address')
      ) {
        console.warn(
          '[contact] Resend 403: CONTACT_TO_EMAIL does not match your Resend account email (or verify a domain at resend.com/domains).'
        );
        return {
          ok: false,
          error:
            'Resend testing mode only allows sending to your Resend account email. Check CONTACT_TO_EMAIL in Secrets or verify a domain at resend.com/domains.',
        };
      }
      console.warn('[contact] Resend API returned:', response.status, errBody.slice(0, 200));
      return { ok: false, error: `Email service returned ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error('[contact] Resend request failed:', err instanceof Error ? err.message : err);
    return { ok: false, error: 'Email service request failed' };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Audio transcription allows larger base64 audio payloads; Huck chat allows longer histories; keep other routes at 32kb.
  app.use('/api/huck/transcribe', express.json({ limit: '12mb' }));
  app.use('/api/huck', express.json({ limit: '128kb' }));
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const supabaseHostStatus = await probeSupabaseHost();
    res.json({
      ok: true,
      databasePersistenceReady:
        isServerSupabaseReady &&
        supabaseHostStatus === 'reachable' &&
        (supabaseKeyRole === 'service_role' || supabaseKeyRole === 'secret' || supabaseKeyRole === 'unknown'),
      supabaseHostStatus,
      supabaseKeyRole,
      emailDeliveryReady: isEmailReady,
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
    let dbFailed = false;
    let dbUnreachable = false;
    let emailed = false;
    let emailFailed = false;

    if (adminSupabase) {
      try {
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
          dbFailed = true;
          if (isNetworkFailure(dbError.message, dbError.details)) {
            dbUnreachable = true;
            cachedDbProbe = { status: 'unreachable', checkedAt: Date.now() };
            console.warn('[contact] Supabase host is unreachable; check SUPABASE_URL or resume paused project.');
          } else if (dbError.code === 'PGRST205') {
            console.warn(
              '[contact] Table public.contact_submissions is missing in Supabase; run supabase/migrations/001_initial_schema.sql in SQL Editor.'
            );
          } else if (dbError.code === '42501') {
            console.warn(
              `[contact] Supabase 42501 permission denied (detected SUPABASE_SERVICE_ROLE_KEY role: ${supabaseKeyRole}). Use the service_role / sb_secret_ key in Settings -> Secrets, not the anon / publishable key.`
            );
          } else {
            console.warn('[contact] Supabase insert failed:', dbError.code ?? 'error', dbError.message);
          }
        } else {
          persisted = true;
          cachedDbProbe = { status: 'reachable', checkedAt: Date.now() };
        }
      } catch (err) {
        dbFailed = true;
        const msg = err instanceof Error ? err.message : String(err);
        if (isNetworkFailure(msg)) {
          dbUnreachable = true;
          cachedDbProbe = { status: 'unreachable', checkedAt: Date.now() };
          console.warn('[contact] Supabase host is unreachable; check SUPABASE_URL or resume paused project.');
        } else {
          console.warn('[contact] Supabase insert threw:', msg);
        }
      }
    }

    if (isEmailReady) {
      const emailResult = await sendResendEmail({ name, email, subject, scope, message });
      if (emailResult.ok) {
        emailed = true;
      } else {
        emailFailed = true;
      }
    }

    if (!persisted && !emailed && (dbFailed || emailFailed)) {
      res.status(dbUnreachable ? 503 : 500).json({
        error: dbUnreachable
          ? 'The database could not be reached right now. Please use Open in Gmail or Copy draft below to send your message.'
          : 'Could not save or email your inquiry right now. Please use Open in Gmail or Copy draft below.',
      });
      return;
    }

    let receipt =
      'Your message passed validation. To deliver inquiries automatically, add RESEND_API_KEY in Settings → Secrets (or finish setting up your Supabase contact_submissions table).';
    if (emailed && persisted) {
      receipt = 'Your inquiry was emailed and saved successfully.';
    } else if (emailed) {
      receipt = 'Your inquiry was emailed directly to Karl.';
    } else if (persisted && emailFailed) {
      receipt =
        'Your inquiry was saved to the database, though email notification could not be sent right now.';
    } else if (persisted) {
      receipt =
        'Your inquiry was saved to the database. Add RESEND_API_KEY in Settings → Secrets to also receive email notifications.';
    }

    res.status(200).json({
      ok: true,
      persisted,
      emailed,
      message: receipt,
    });
  });

  app.post('/api/huck', async (req: Request, res: Response) => {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';
    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 24);

    const rate = checkHuckRateLimit(ipHash);
    if (rate.limited) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Huck is taking a quick breather. Your limit resets in about ${formatWaitLabel(rate.retryMinutes)}.`,
      });
      return;
    }

    if (!huckAi) {
      res.status(503).json({
        error:
          'Huck is not connected yet. Set GEMINI_API_KEY in Settings > Secrets to turn on live AI answers.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const messages = rawMessages
      .slice(-HUCK_MAX_MESSAGES)
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const obj = item as { role?: unknown; text?: unknown };
        const role = obj.role === 'assistant' ? 'assistant' : obj.role === 'user' ? 'user' : null;
        const text = sanitizeText(obj.text, HUCK_MAX_MESSAGE_LENGTH);
        if (!role || !text) return null;
        return { role, text } as const;
      })
      .filter((m): m is { role: 'user' | 'assistant'; text: string } => m !== null);

    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please type a question for Huck first.' });
      return;
    }

    const rawMode = typeof body.mode === 'string' ? body.mode : 'all';
    const mode: HuckFocusMode =
      rawMode === 'gamedev' || rawMode === 'webdev' || rawMode === 'portfolio' ? rawMode : 'all';

    const rawStyle = typeof body.style === 'string' ? body.style : 'simple';
    const style: HuckTeachingStyle =
      rawStyle === 'deep' || rawStyle === 'code' ? rawStyle : 'simple';

    const rawContext =
      body.context && typeof body.context === 'object' ? (body.context as Record<string, unknown>) : {};
    const pageContext: HuckPageContext = {
      page: sanitizeText(rawContext.page, 40) || undefined,
      projectTitle: sanitizeText(rawContext.projectTitle, 100) || undefined,
    };

    const latestQuestion = messages[messages.length - 1].text;
    const systemInstruction = buildHuckSystemInstruction(mode, style, pageContext, latestQuestion);
    const thinkingLevel = getThinkingLevelForStyle(style);
    const wantsStream = body.stream === true;
    const ai = huckAi;

    const writeSse = (event: string, data: Record<string, unknown>) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const mapError = (err: unknown): { status: number; error: string } => {
      const msg = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        return {
          status: 429,
          error:
            'Huck has reached the current Gemini usage limit. Per minute limits usually reset in about 1 minute, and daily free limits reset at midnight Pacific Time.',
        };
      }
      if (
        status === 403 ||
        status === 400 ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED')
      ) {
        return {
          status: 502,
          error: 'Please check the GEMINI_API_KEY configuration in Settings > Secrets.',
        };
      }
      return {
        status: 502,
        error: 'Huck could not reach the AI service right now. Please try again in a moment.',
      };
    };

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      let closed = false;
      req.on('close', () => {
        closed = true;
      });

      let emittedText = false;
      try {
        const stream = await ai.interactions.create({
          model: 'gemini-helium',
          input: formatHuckInput(messages),
          system_instruction: systemInstruction,
          generation_config: { thinking_level: thinkingLevel },
          stream: true,
          store: false,
        });

        for await (const event of stream) {
          if (closed) break;
          if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
            emittedText = true;
            writeSse('delta', { text: event.delta.text });
          }
        }

        if (!closed) {
          if (!emittedText) {
            writeSse('error', {
              error: 'Huck did not return an answer that time. Please try rephrasing your question.',
            });
          } else {
            writeSse('done', { ok: true });
          }
          res.end();
        }
      } catch (err) {
        console.error('[huck] Gemini stream failed:', err instanceof Error ? err.message.slice(0, 220) : err);
        if (!closed) {
          const mapped = mapError(err);
          writeSse('error', { error: mapped.error });
          res.end();
        }
      }
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: formatHuckInput(messages),
        system_instruction: systemInstruction,
        generation_config: { thinking_level: thinkingLevel },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Huck did not return an answer that time. Please try rephrasing your question.',
        });
        return;
      }

      res.status(200).json({ ok: true, reply });
    } catch (err) {
      console.error('[huck] Gemini request failed:', err instanceof Error ? err.message.slice(0, 220) : err);
      const mapped = mapError(err);
      res.status(mapped.status).json({ error: mapped.error });
    }
  });

  app.post('/api/huck/speak', async (req: Request, res: Response) => {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';
    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 24);

    const rate = checkHuckRateLimit(ipHash);
    if (rate.limited) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Voice limit reached. It resets in about ${formatWaitLabel(rate.retryMinutes)}.`,
      });
      return;
    }

    if (!audioAi) {
      res.status(503).json({
        error: 'Huck voice is not connected yet. Set GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const spokenText = toSpeakableText(typeof body.text === 'string' ? body.text : '', HUCK_MAX_SPEECH_LENGTH);
    if (!spokenText) {
      res.status(400).json({ error: 'Nothing to read aloud.' });
      return;
    }

    const requestedVoice = typeof body.voice === 'string' ? body.voice : HUCK_DEFAULT_VOICE;
    const voice: HuckVoiceName = (HUCK_VOICES as readonly string[]).includes(requestedVoice)
      ? (requestedVoice as HuckVoiceName)
      : HUCK_DEFAULT_VOICE;

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: spokenText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, clear, encouraging college professor speaking naturally at a comfortable pace',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ language: 'en-US', voice }],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Huck could not generate voice audio right now.' });
        return;
      }

      res.status(200).json({
        ok: true,
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      console.error('[huck-speak] TTS failed:', status ?? '', msg.slice(0, 220));
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Voice usage limit reached on Gemini. Per minute limits usually reset in about 1 minute, and daily free limits reset at midnight Pacific Time.',
        });
        return;
      }
      res.status(502).json({ error: 'Could not play Huck voice right now. Please try again.' });
    }
  });

  app.post('/api/huck/transcribe', async (req: Request, res: Response) => {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';
    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 24);

    const rate = checkHuckRateLimit(ipHash);
    if (rate.limited) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `Too many voice recordings right now. Your limit resets in about ${formatWaitLabel(rate.retryMinutes)}.`,
      });
      return;
    }

    if (!audioAi) {
      res.status(503).json({
        error: 'Voice input is not connected yet. Set GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType = normalizeAudioMimeType(body.mimeType);

    if (!audioBase64 || audioBase64.length < 100 || !mimeType) {
      res.status(400).json({ error: 'Recording was empty or unsupported. Please try speaking again.' });
      return;
    }
    if (audioBase64.length > HUCK_MAX_AUDIO_BASE64_LENGTH) {
      res.status(413).json({ error: 'Recording is too long. Please keep voice messages under 90 seconds.' });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: "Transcribe this spoken question accurately. It may mention game development or web development terms like Unity, C#, React, TypeScript, Cloudflare Workers, or Karl's projects (D.A.L.D.A.L, Don't Pawl Down, Tabi Tabi Po, Get Iced, My SignPal, QuRE, Set the Table). Output only the transcribed words.",
          },
        ],
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(422).json({ error: 'Could not catch any words. Please try speaking a little closer to your mic.' });
        return;
      }

      res.status(200).json({ ok: true, text });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      console.error('[huck-transcribe] Transcription failed:', status ?? '', msg.slice(0, 220));
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Voice input usage limit reached on Gemini. Per minute limits usually reset in about 1 minute, and daily free limits reset at midnight Pacific Time.',
        });
        return;
      }
      res.status(502).json({ error: 'Could not transcribe that recording. Please try typing or record again.' });
    }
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
