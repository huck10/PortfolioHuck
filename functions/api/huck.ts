import { GoogleGenAI } from '@google/genai';
import {
  buildHuckSystemInstruction,
  formatHuckInput,
  getThinkingLevelForStyle,
  HUCK_MAX_MESSAGE_LENGTH,
  HUCK_MAX_MESSAGES,
  type HuckFocusMode,
  type HuckPageContext,
  type HuckTeachingStyle,
} from '../../src/lib/huckConfig.ts';

interface CloudflareEnv {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
}

const HUCK_MODEL = 'gemini-helium';
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 150;
const rateBuckets = new Map<string, number[]>();

let cachedAi: GoogleGenAI | null = null;
let cachedAiKey = '';

function getAiClient(apiKey: string): GoogleGenAI {
  if (cachedAi && cachedAiKey === apiKey) return cachedAi;
  cachedAiKey = apiKey;
  cachedAi = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  return cachedAi;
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

function sanitizeMessage(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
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

function sseChunk(event: string, data: Record<string, unknown>): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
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

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;

  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Huck has reached the current Gemini usage limit. Per minute limits usually reset in about 1 minute, and daily free limits reset at midnight Pacific Time.',
    };
  }
  if (status === 403 || status === 400 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 502,
      message: 'Please check the GEMINI_API_KEY configuration in Settings > Secrets or Cloudflare Secrets.',
    };
  }
  return {
    status: 502,
    message: 'Huck could not reach the AI service right now. Please try again in a moment.',
  };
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
        error: `Huck is taking a quick breather. Your limit resets in about ${formatWaitLabel(rate.retryMinutes)}.`,
      },
      429,
      { 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  const apiKey = stripOuterQuotes(env.GEMINI_API_KEY);
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return jsonResponse(
      {
        error:
          'Huck is not connected yet. Add GEMINI_API_KEY to your Cloudflare Worker secrets to turn on live AI answers.',
      },
      503
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === 'object') {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages = rawMessages
    .slice(-HUCK_MAX_MESSAGES)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as { role?: unknown; text?: unknown };
      const role = obj.role === 'assistant' ? 'assistant' : obj.role === 'user' ? 'user' : null;
      const text = sanitizeMessage(obj.text, HUCK_MAX_MESSAGE_LENGTH);
      if (!role || !text) return null;
      return { role, text } as const;
    })
    .filter((m): m is { role: 'user' | 'assistant'; text: string } => m !== null);

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return jsonResponse({ error: 'Please type a question for Huck first.' }, 400);
  }

  const rawMode = typeof body.mode === 'string' ? body.mode : 'all';
  const mode: HuckFocusMode =
    rawMode === 'gamedev' || rawMode === 'webdev' || rawMode === 'portfolio' ? rawMode : 'all';

  const rawStyle = typeof body.style === 'string' ? body.style : 'simple';
  const style: HuckTeachingStyle =
    rawStyle === 'deep' || rawStyle === 'code' ? rawStyle : 'simple';

  const rawContext = body.context && typeof body.context === 'object' ? (body.context as Record<string, unknown>) : {};
  const pageContext: HuckPageContext = {
    page: sanitizeMessage(rawContext.page, 40) || undefined,
    projectTitle: sanitizeMessage(rawContext.projectTitle, 100) || undefined,
  };

  const latestQuestion = messages[messages.length - 1].text;
  const systemInstruction = buildHuckSystemInstruction(mode, style, pageContext, latestQuestion);
  const thinkingLevel = getThinkingLevelForStyle(style);
  const wantsStream = body.stream === true;

  const ai = getAiClient(apiKey);

  if (wantsStream) {
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let emittedText = false;
        let streamClosed = false;
        const safeEnqueue = (chunk: string) => {
          if (streamClosed || request.signal.aborted) return;
          try {
            controller.enqueue(encoder.encode(chunk));
          } catch {
            streamClosed = true;
          }
        };
        const safeClose = () => {
          if (streamClosed) return;
          streamClosed = true;
          try {
            controller.close();
          } catch {
            // Already closed by runtime
          }
        };

        try {
          const stream = await ai.interactions.create({
            model: HUCK_MODEL,
            input: formatHuckInput(messages),
            system_instruction: systemInstruction,
            generation_config: { thinking_level: thinkingLevel },
            stream: true,
            store: false,
          });

          for await (const event of stream) {
            if (streamClosed || request.signal.aborted) break;
            if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
              emittedText = true;
              safeEnqueue(sseChunk('delta', { text: event.delta.text }));
            }
          }

          if (!streamClosed && !request.signal.aborted) {
            if (!emittedText) {
              safeEnqueue(
                sseChunk('error', {
                  error: 'Huck did not return an answer that time. Please try rephrasing your question.',
                })
              );
            } else {
              safeEnqueue(sseChunk('done', { ok: true }));
            }
          }
        } catch (err) {
          console.error('[huck] Gemini stream failed:', err instanceof Error ? err.message.slice(0, 220) : err);
          if (!streamClosed && !request.signal.aborted) {
            const mapped = mapGeminiError(err);
            safeEnqueue(sseChunk('error', { error: mapped.message }));
          }
        } finally {
          safeClose();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
    });
  }

  try {
    const interaction = await ai.interactions.create({
      model: HUCK_MODEL,
      input: formatHuckInput(messages),
      system_instruction: systemInstruction,
      generation_config: { thinking_level: thinkingLevel },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return jsonResponse(
        { error: 'Huck did not return an answer that time. Please try rephrasing your question.' },
        502
      );
    }

    return jsonResponse({ ok: true, reply }, 200);
  } catch (err) {
    console.error('[huck] Gemini request failed:', err instanceof Error ? err.message.slice(0, 220) : err);
    const mapped = mapGeminiError(err);
    return jsonResponse({ error: mapped.message }, mapped.status);
  }
}
