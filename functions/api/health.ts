interface CloudflareEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
}

interface PagesContext {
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

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { env } = context;
  const supabaseUrl = normalizeSupabaseUrl(env.SUPABASE_URL ?? '');
  const serviceRoleKey = stripOuterQuotes(env.SUPABASE_SERVICE_ROLE_KEY);
  const resendApiKey = stripOuterQuotes(env.RESEND_API_KEY);
  const contactToEmail = stripOuterQuotes(env.CONTACT_TO_EMAIL) || 'karlbalaton10@gmail.com';

  const databasePersistenceReady =
    Boolean(supabaseUrl) &&
    serviceRoleKey.length > 20 &&
    !serviceRoleKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY');

  const emailDeliveryReady =
    resendApiKey.length > 10 &&
    !resendApiKey.includes('YOUR_RESEND_API_KEY') &&
    /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(contactToEmail);

  return new Response(
    JSON.stringify({
      ok: true,
      runtime: 'cloudflare-pages-functions',
      databasePersistenceReady,
      emailDeliveryReady,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    }
  );
}
