import { onRequestPost as handleContactPost } from './functions/api/contact.ts';
import { onRequestGet as handleHealthGet } from './functions/api/health.ts';
import { onRequestPost as handleHuckPost } from './functions/api/huck.ts';
import { onRequestPost as handleHuckSpeakPost } from './functions/api/huck-speak.ts';
import { onRequestPost as handleHuckTranscribePost } from './functions/api/huck-transcribe.ts';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsBinding;
  GEMINI_API_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      if (request.method === 'GET') {
        return handleHealthGet({ env });
      }
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    if (url.pathname === '/api/contact') {
      if (request.method === 'POST') {
        return handleContactPost({ request, env });
      }
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    if (url.pathname === '/api/huck') {
      if (request.method === 'POST') {
        return handleHuckPost({ request, env });
      }
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    if (url.pathname === '/api/huck/speak') {
      if (request.method === 'POST') {
        return handleHuckSpeakPost({ request, env });
      }
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    if (url.pathname === '/api/huck/transcribe') {
      if (request.method === 'POST') {
        return handleHuckTranscribePost({ request, env });
      }
      return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
