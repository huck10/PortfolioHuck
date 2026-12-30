import { GoogleGenAI } from '@google/genai';
import {
  HUCK_DEFAULT_VOICE,
  HUCK_MAX_SPEECH_LENGTH,
  HUCK_VOICES,
  toSpeakableText,
  type HuckVoiceName,
} from '../../src/lib/huckConfig.ts';

interface CloudflareEnv {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 30;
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

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'no-store',
    },
  });
}

function isRateLimited(key: string): boolean {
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
    return true;
  }
  active.push(now);
  rateBuckets.set(key, active);
  return false;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return jsonResponse(
      { error: 'Voice limit reached for now. Please wait a minute and try again.' },
      429
    );
  }

  const apiKey = stripOuterQuotes(env.GEMINI_API_KEY);
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return jsonResponse(
      { error: 'Huck voice is not connected yet. Check GEMINI_API_KEY in Cloudflare secrets.' },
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

  const rawText = typeof body.text === 'string' ? body.text : '';
  const spokenText = toSpeakableText(rawText, HUCK_MAX_SPEECH_LENGTH);
  if (!spokenText) {
    return jsonResponse({ error: 'Nothing to read aloud.' }, 400);
  }

  const requestedVoice = typeof body.voice === 'string' ? body.voice : HUCK_DEFAULT_VOICE;
  const voice: HuckVoiceName = (HUCK_VOICES as readonly string[]).includes(requestedVoice)
    ? (requestedVoice as HuckVoiceName)
    : HUCK_DEFAULT_VOICE;

  try {
    const audioAi = getAudioClient(apiKey);
    const interaction = await audioAi.interactions.create({
      model: TTS_MODEL,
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
      return jsonResponse({ error: 'Huck could not generate voice audio right now.' }, 502);
    }

    return jsonResponse(
      {
        ok: true,
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      },
      200
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const status = (err as { status?: number })?.status;
    console.error('[huck-speak] TTS failed:', status ?? '', msg.slice(0, 220));
    if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
      return jsonResponse({ error: 'Voice usage limit reached. Please try again shortly.' }, 429);
    }
    return jsonResponse({ error: 'Could not play Huck voice right now. Please try again.' }, 502);
  }
}
