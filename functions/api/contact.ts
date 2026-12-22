interface CloudflareEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: CloudflareEnv;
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

function normalizeSupabaseUrl(raw: string): string {
  const cleaned = stripOuterQuotes(raw);
  if (!cleaned || cleaned.includes('YOUR_PROJECT_REF')) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.origin;
  } catch {
    return '';
  }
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

async function sha256HexPrefix(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = Array.from(new Uint8Array(digest));
  return bytes
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 24);
}

function fetchWithTimeout(input: string, init: RequestInit): Promise<Response> {
  return fetch(input, { ...init, signal: AbortSignal.timeout(8000) });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === 'object') {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 254);
  const subject = sanitizeText(body.subject, 200);
  const scope = sanitizeText(body.scope, 60) || 'General';
  const message = sanitizeText(body.message, 5000);

  if (name.length < 2) {
    return jsonResponse({ error: 'Name must be at least 2 characters.' }, 400);
  }
  if (!/^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(email)) {
    return jsonResponse({ error: 'Please provide a valid email address.' }, 400);
  }
  if (subject.length < 3) {
    return jsonResponse({ error: 'Subject must be at least 3 characters.' }, 400);
  }
  if (message.length < 10) {
    return jsonResponse({ error: 'Message must be at least 10 characters.' }, 400);
  }

  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const ipHash = await sha256HexPrefix(clientIp);

  const supabaseUrl = normalizeSupabaseUrl(env.SUPABASE_URL ?? '');
  const serviceRoleKey = stripOuterQuotes(env.SUPABASE_SERVICE_ROLE_KEY);
  const resendApiKey = stripOuterQuotes(env.RESEND_API_KEY);
  const contactToEmail = stripOuterQuotes(env.CONTACT_TO_EMAIL) || 'karlbalaton10@gmail.com';
  const contactFromEmail =
    stripOuterQuotes(env.CONTACT_FROM_EMAIL) || 'Portfolio Inquiry <onboarding@resend.dev>';

  const isSupabaseReady =
    Boolean(supabaseUrl) &&
    serviceRoleKey.length > 20 &&
    !serviceRoleKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY');

  const isEmailReady =
    resendApiKey.length > 10 &&
    !resendApiKey.includes('YOUR_RESEND_API_KEY') &&
    /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(contactToEmail);

  let persisted = false;
  let dbFailed = false;
  let emailed = false;
  let emailFailed = false;

  if (isSupabaseReady) {
    try {
      const dbRes = await fetchWithTimeout(`${supabaseUrl}/rest/v1/contact_submissions`, {
        method: 'POST',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          scope,
          message,
          ip_hash: ipHash,
          status: 'new',
        }),
      });
      if (dbRes.ok) {
        persisted = true;
      } else {
        dbFailed = true;
        const errText = await dbRes.text().catch(() => '');
        console.warn('[contact] Supabase REST error:', dbRes.status, errText.slice(0, 200));
      }
    } catch (err) {
      dbFailed = true;
      console.warn('[contact] Supabase REST fetch failed:', err instanceof Error ? err.message : err);
    }
  }

  if (isEmailReady) {
    const safeSubject = stripHeaderBreaks(`[Portfolio Inquiry] ${subject}`);
    const plainText = [
      'New portfolio inquiry',
      '',
      `From: ${name} <${email}>`,
      `Topic & Timeline: ${scope}`,
      `Subject: ${subject}`,
      '',
      message,
    ].join('\n');

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #16233b; line-height: 1.55;">
        <h2 style="margin: 0 0 12px;">New Portfolio Inquiry</h2>
        <p style="margin: 4px 0;"><strong>From:</strong> ${escapeHtml(name)} (&lt;${escapeHtml(email)}&gt;)</p>
        <p style="margin: 4px 0;"><strong>Topic &amp; Timeline:</strong> ${escapeHtml(scope)}</p>
        <p style="margin: 4px 0 16px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <div style="padding: 14px 16px; background: #f6f4ef; border: 1px solid #e2ddd2; border-radius: 10px; white-space: pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `;

    try {
      const emailRes = await fetchWithTimeout('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: contactFromEmail,
          to: [contactToEmail],
          reply_to: email,
          subject: safeSubject,
          text: plainText,
          html,
        }),
      });
      if (emailRes.ok) {
        emailed = true;
      } else {
        emailFailed = true;
        const errText = await emailRes.text().catch(() => '');
        console.warn('[contact] Resend API returned:', emailRes.status, errText.slice(0, 200));
      }
    } catch (err) {
      emailFailed = true;
      console.warn('[contact] Resend fetch failed:', err instanceof Error ? err.message : err);
    }
  }

  if (!isSupabaseReady && !isEmailReady) {
    return jsonResponse(
      {
        error:
          'Contact backend environment variables are not configured on Cloudflare Pages yet. Add SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and/or RESEND_API_KEY in Cloudflare Pages → Settings → Environment variables, then redeploy.',
      },
      503
    );
  }

  if (!persisted && !emailed && (dbFailed || emailFailed)) {
    return jsonResponse(
      {
        error:
          'Could not save or email your inquiry right now. Please use Open in Gmail or Copy draft below.',
      },
      502
    );
  }

  let receipt = 'Your inquiry was received.';
  if (emailed && persisted) {
    receipt = 'Your inquiry was emailed and saved successfully.';
  } else if (emailed) {
    receipt = 'Your inquiry was emailed directly to Karl.';
  } else if (persisted && emailFailed) {
    receipt =
      'Your inquiry was saved to the database, though email notification could not be sent right now.';
  } else if (persisted) {
    receipt =
      'Your inquiry was saved to the database. Add RESEND_API_KEY in Cloudflare environment variables to also receive email notifications.';
  }

  return jsonResponse({ ok: true, persisted, emailed, message: receipt }, 200);
}
