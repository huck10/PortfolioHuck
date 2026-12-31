import { GoogleGenAI } from '@google/genai';
import {
  HUCK_MAX_AUDIO_BASE64_LENGTH,
  normalizeAudioMimeType,
} from '../../src/lib/huckConfig.ts';

interface CloudflareEnv {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 100;
const rateBuckets = new Map<string, number[]>();

let cachedAudioAi: GoogleGenAI | null = null;
let cachedAudioKey = '';

function getAudioClient(apiKey: string): GoogleGenAI {
  if (cachedAudioAi && cachedAudioKey === apiKey) return cachedAudioAi;
  cachedAudioKey = apiKey;
  cachedAudioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  return cachedAudioAi;
}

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

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function formatWaitLabel(minutes: number): string {
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

function checkRateLimit(key: string): {
  limited: boolean;
  retryAfterSec: number;
  retryMinutes: number;
} {
  const now = Date.now();
  if (rateBuckets.size > 200) {
    for (const [bucketKey, timestamps] of rateBuckets) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(bucketKey);
      else rateBuckets.set(bucketKey, fresh);
    }
  }
  const active = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (active.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(key, active);
    const oldest = Math.min(...active);
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    const retryMinutes = Math.max(1, Math.ceil(retryAfterSec / 60));
    return { limited: true, retryAfterSec, retryMinutes };
  }
  active.push(now);
  rateBuckets.set(key, active);
  return { limited: false, retryAfterSec: 0, retryMinutes: 0 };
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';

  const rate = checkRateLimit(clientIp);
  if (rate.limited) {
    return jsonResponse(
      {
        error: `Too many voice recordings right now. Your limit resets in about ${formatWaitLabel(rate.retryMinutes)}.`,
      },
      429,
      { 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  const apiKey = stripOuterQuotes(env.GEMINI_API_KEY);
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return jsonResponse(
      { error: 'Voice input is not connected yet. Check GEMINI_API_KEY in Cloudflare secrets.' },
      503
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === 'object') body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
  const mimeType = normalizeAudioMimeType(body.mimeType);

  if (!audioBase64 || audioBase64.length < 100 || !mimeType) {
    return jsonResponse({ error: 'Recording was empty or unsupported. Please try speaking again.' }, 400);
  }
  if (audioBase64.length > HUCK_MAX_AUDIO_BASE64_LENGTH) {
    return jsonResponse({ error: 'Recording is too long. Please keep voice messages under 90 seconds.' }, 413);
  }

  try {
    const audioAi = getAudioClient(apiKey);
    const interaction = await audioAi.interactions.create({
      model: TRANSCRIBE_MODEL,
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe this spoken question accurately. It may mention game development or web development terms like Unity, C#, React, TypeScript, Cloudflare Workers, or Karl\'s projects (D.A.L.D.A.L, Don\'t Pawl Down, Tabi Tabi Po, Get Iced, My SignPal, QuRE, Set the Table). Output only the transcribed words.',
        },
      ],
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      return jsonResponse({ error: 'Could not catch any words. Please try speaking a little closer to your mic.' }, 422);
    }

    return jsonResponse({ ok: true, text }, 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const status = (err as { status?: number })?.status;
    console.error('[huck-transcribe] Transcription failed:', status ?? '', msg.slice(0, 220));
    if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
      return jsonResponse(
        {
          error:
            'Voice input usage limit reached on Gemini. Per minute limits usually reset in about 1 minute, and daily free limits reset at midnight Pacific Time.',
        },
        429
      );
    }
    return jsonResponse({ error: 'Could not transcribe that recording. Please try typing or record again.' }, 502);
  }
}
