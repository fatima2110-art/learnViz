// Shared auth gate for content-engine functions.
// Mirrors the super_admin check that the original generate-simulation used, so
// the AI/LLM endpoints (which spend the Gemini key) stay super_admin-only.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import { corsHeaders } from './cors.ts';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export type AuthResult =
  | { ok: true; userId: string }
  | { ok: false; response: Response };

// Verifies the caller's bearer token and requires role === 'super_admin'.
// Returns a ready-to-send error Response on any failure.
export async function requireSuperAdmin(req: Request): Promise<AuthResult> {
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANON_KEY) {
    return { ok: false, response: json({ error: 'server_error' }, 500) };
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader) return { ok: false, response: json({ error: 'unauthorized' }, 401) };
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return { ok: false, response: json({ error: 'unauthorized' }, 401) };

  const caller = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerErr } = await caller.auth.getUser(token);
  if (callerErr || !callerData?.user) return { ok: false, response: json({ error: 'unauthorized' }, 401) };

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile, error: profileErr } = await admin
    .from('users')
    .select('id, role')
    .eq('id', callerData.user.id)
    .maybeSingle();
  if (profileErr || !profile) return { ok: false, response: json({ error: 'unauthorized' }, 401) };
  if (profile.role !== 'super_admin') return { ok: false, response: json({ error: 'forbidden' }, 403) };

  return { ok: true, userId: callerData.user.id };
}
