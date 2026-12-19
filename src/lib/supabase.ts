import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function isValidHttpUrl(value: string): boolean {
  if (!value || value.includes('YOUR_PROJECT_REF')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured: boolean =
  isValidHttpUrl(rawUrl) &&
  rawAnonKey.length > 20 &&
  !rawAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface ConnectivityResult {
  configured: boolean;
  connected: boolean;
  latencyMs: number | null;
  error: string | null;
}

/**
 * Verifies live read connectivity against Supabase PostgreSQL using the public anon client.
 */
export async function testDatabaseConnectivity(): Promise<ConnectivityResult> {
  if (!supabase) {
    return {
      configured: false,
      connected: false,
      latencyMs: null,
      error: 'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not configured.',
    };
  }

  const startedAt = performance.now();
  try {
    const { error } = await supabase.from('projects').select('id', { head: true, count: 'exact' });
    const latencyMs = Math.round(performance.now() - startedAt);

    if (error) {
      return {
        configured: true,
        connected: false,
        latencyMs,
        error: error.message,
      };
    }

    return {
      configured: true,
      connected: true,
      latencyMs,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      latencyMs: Math.round(performance.now() - startedAt),
      error: err instanceof Error ? err.message : 'Unable to reach Supabase.',
    };
  }
}
