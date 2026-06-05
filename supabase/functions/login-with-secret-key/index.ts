// ============================================================================
// supabase/functions/login-with-secret-key/index.ts
// PTB Visual Learning Platform — Academy-student sign-in via 16-char key
// ----------------------------------------------------------------------------
// Flow:
//   1. Receive { key } from client.
//   2. Validate format (16 alphanumeric uppercase).
//   3. Rate-limit by client IP (5 attempts / 15 min — see notes below).
//   4. Look up secret_keys row (service_role bypasses RLS).
//   5. Branch on status: active → proceed, revoked → 'key_revoked', else
//      'invalid_key'.
//   6. Look up the paired secret_key_auth row (synthetic email + password).
//   7. Call supabase.auth.signInWithPassword on a fresh anon-key client.
//   8. Return the resulting session tokens to the browser.
//
// HTTP status convention:
//   • 200 + { error: 'code' }     for expected application outcomes
//                                  ('invalid_key', 'key_revoked', 'rate_limited')
//     — keeps the JS client's invoke() path uncluttered.
//   • 4xx                          for malformed requests
//     (no body, not JSON, wrong method).
//   • 5xx                          for genuine server failures
//     (missing env, DB errors, unexpected exceptions).
//
// Deploy:
//   supabase functions deploy login-with-secret-key
//   # Env vars consumed at runtime:
//   #   SUPABASE_URL                — auto-set by Supabase
//   #   SUPABASE_ANON_KEY           — auto-set by Supabase
//   #   SUPABASE_SERVICE_ROLE_KEY   — auto-set by Supabase
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

// ── Rate limiting ───────────────────────────────────────────────────────────
// Implementation: per-IP sliding-window list of attempt timestamps held in an
// in-memory Map. Lazy cleanup on each check + a one-minute interval that
// prunes IPs with no recent activity so the Map can't grow without bound.
//
// Why in-memory (and not Upstash Redis / DB-backed counters):
//   • Zero external dependencies — keeps MVP infra minimal.
//   • A single Deno Deploy worker handles many requests; the cap is
//     effective against an attacker hitting one IP through one worker.
//
//   TRADE-OFF — soft limit, not hard:
//   Under load Deno Deploy can spin up N worker instances, each with its
//   own Map. A coordinated attacker could in principle spread attempts
//   across instances and get up to N × MAX_ATTEMPTS tries per window.
//   For our traffic volumes (Pakistani edtech MVP), the soft limit is
//   sufficient. Supabase Auth's own brute-force limits sit underneath as
//   defense-in-depth.
//
//   PRODUCTION UPGRADE PATH:
//   Swap the Map for an Upstash Redis client. The check function becomes
//   `await redis.incr(key)` with a 15-min TTL. ~10 lines of changes; the
//   handler signature stays identical.

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const history = (attempts.get(ip) ?? []).filter((t) => t > cutoff);

  if (history.length >= MAX_ATTEMPTS) {
    attempts.set(ip, history);
    return true;
  }
  history.push(now);
  attempts.set(ip, history);
  return false;
}

setInterval(() => {
  const cutoff = Date.now() - WINDOW_MS;
  for (const [ip, history] of attempts.entries()) {
    const recent = history.filter((t) => t > cutoff);
    if (recent.length === 0) attempts.delete(ip);
    else attempts.set(ip, recent);
  }
}, 60 * 1000);


// ── Helpers ─────────────────────────────────────────────────────────────────

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'content-type': 'application/json' },
  });
}

function clientIp(req: Request): string {
  // Supabase Edge Functions sit behind a proxy that sets x-forwarded-for.
  // Cloudflare's cf-connecting-ip is the more accurate header when present.
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();

  // Bucket all unknown-source traffic together — preferable to evading the
  // limit by spoofing the absence of the header.
  return 'unknown';
}


// ── Handler ─────────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }
  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  // 1. Rate limit by IP, before any work.
  if (isRateLimited(clientIp(req))) {
    return json({ error: 'rate_limited' });
  }

  // 2. Parse + validate body.
  let body: { key?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }

  const raw = typeof body.key === 'string' ? body.key : '';
  const key = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z0-9]{16}$/.test(key)) {
    return json({ error: 'invalid_key' });
  }

  // 3. Service-role client for the DB lookups (bypasses RLS).
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

  if (!SUPABASE_URL || !SERVICE_ROLE || !ANON_KEY) {
    console.error('[login-with-secret-key] missing env vars');
    return json({ error: 'server_error' }, 500);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 4. Look up the key (regardless of status — we want to distinguish
  //    revoked from missing for the user-facing message).
  const { data: keyRow, error: keyErr } = await admin
    .from('secret_keys')
    .select('id, status, student_user_id')
    .eq('key', key)
    .maybeSingle();

  if (keyErr) {
    console.error('[login-with-secret-key] secret_keys lookup failed:', keyErr.message);
    return json({ error: 'server_error' }, 500);
  }
  if (!keyRow) {
    return json({ error: 'invalid_key' });
  }
  if (keyRow.status === 'revoked') {
    return json({ error: 'key_revoked' });
  }
  if (keyRow.status !== 'active') {
    return json({ error: 'invalid_key' });
  }

  // 4b. Block login if the student's user row is not active. Academies hand
  //     out a key the moment they enroll a student, but the student can't use
  //     it until the academy owner explicitly approves them.
  //
  //     account_pending   — academy enrolled but hasn't approved yet
  //     account_suspended — access revoked (by academy_owner) or super_admin
  //
  //     student_user_id should always be set for academy-issued keys (the
  //     enroll-student edge function stamps it at creation). If it's somehow
  //     NULL we fall through to invalid_key rather than leaking the state.
  if (keyRow.student_user_id) {
    const { data: studentRow, error: studentErr } = await admin
      .from('users')
      .select('status')
      .eq('id', keyRow.student_user_id)
      .maybeSingle();

    if (studentErr) {
      console.error('[login-with-secret-key] users lookup failed:', studentErr.message);
      return json({ error: 'server_error' }, 500);
    }
    if (!studentRow) {
      // Key has a pointer but no matching user row — treat as invalid_key
      // rather than leaking the internal inconsistency.
      console.error(
        '[login-with-secret-key] orphan secret_key — user row missing for',
        keyRow.student_user_id,
      );
      return json({ error: 'invalid_key' });
    }
    if (studentRow.status === 'pending_approval') {
      return json({ error: 'account_pending' });
    }
    if (studentRow.status === 'suspended') {
      return json({ error: 'account_suspended' });
    }
    // anything else is treated as active and we fall through to sign-in
  }

  // 5. Fetch the synthetic credentials.
  const { data: authRow, error: authErr } = await admin
    .from('secret_key_auth')
    .select('auth_email, auth_password_hash')
    .eq('secret_key_id', keyRow.id)
    .maybeSingle();

  if (authErr) {
    console.error('[login-with-secret-key] secret_key_auth lookup failed:', authErr.message);
    return json({ error: 'server_error' }, 500);
  }
  if (!authRow) {
    // Key exists and is active, but no companion auth row. This means the
    // academy_owner provisioning step never completed — surface as
    // invalid_key so we don't leak internal state to the caller.
    console.error('[login-with-secret-key] secret_key_auth row missing for key', keyRow.id);
    return json({ error: 'invalid_key' });
  }

  // 6. Sign in via Supabase Auth using a separate anon-key client. We use
  //    a non-service-role client here so the returned session is a normal
  //    user session, not anything privileged.
  const auth = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: signInData, error: signInErr } = await auth.auth.signInWithPassword({
    email: authRow.auth_email,
    password: authRow.auth_password_hash,
  });

  if (signInErr || !signInData?.session) {
    // The most likely cause: the auth.users row was deleted out from under
    // the secret_key_auth row, leaving them out of sync. Surface as
    // invalid_key to the caller; log internally for ops to triage.
    console.error(
      '[login-with-secret-key] signInWithPassword failed:',
      signInErr?.message ?? 'no session returned',
    );
    return json({ error: 'invalid_key' });
  }

  // 7. Return only the fields the client needs to call setSession.
  //    DO NOT log this object — it contains tokens.
  const s = signInData.session;
  return json({
    access_token: s.access_token,
    refresh_token: s.refresh_token,
    expires_in: s.expires_in,
    expires_at: s.expires_at,
    token_type: s.token_type,
  });
});
