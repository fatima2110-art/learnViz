// ============================================================================
// supabase/functions/approve-student/index.ts
// PTB Visual Learning Platform — Academy-side approval of pending students
// ----------------------------------------------------------------------------
// Flow (called by academy_owner from the Pending Students page):
//   1. Authenticate the caller and verify they are an academy_owner of an
//      ACTIVE academy.
//   2. Accept either a single student_id or an array student_ids.
//   3. Verify every target student belongs to the caller's academy AND is
//      currently in status='pending_approval'. Reject if any fails — bulk
//      approvals are all-or-nothing to avoid partial state.
//   4. Flip every target user to status='active', stamping approved_at and
//      approved_by.
//   5. Fetch the matching secret_keys rows so the response can hand the
//      academy the credentials it needs to give the student.
//   6. Return { academy_name, credentials: [{ student_id, student_name, key,
//      class_name, class_grade }] }.
//
// SECURITY NOTES (same shape as enroll-student):
//   service_role bypasses RLS, so authz is enforced manually:
//     (a) JWT decodes to a known user
//     (b) That user is role='academy_owner' with academy_id set
//     (c) Their academy is status='active'
//     (d) Every student_id targets a user with academy_id matching (b) and
//         status='pending_approval'
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

// ── HTTP helpers ────────────────────────────────────────────────────────────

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

// ── Handler ─────────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // 1. Env
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ANON_KEY     = Deno.env.get('SUPABASE_ANON_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANON_KEY) {
    console.error('[approve-student] missing env vars');
    return json({ error: 'server_error' }, 500);
  }

  // 2. Authenticate the caller
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return json({ error: 'unauthorized' }, 401);

  const caller = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerErr } = await caller.auth.getUser();
  if (callerErr || !callerData?.user) {
    return json({ error: 'unauthorized' }, 401);
  }
  const callerId = callerData.user.id;

  // 3. Service-role client
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 4. Verify caller is an academy_owner of an active academy
  const { data: profile, error: profileErr } = await admin
    .from('users')
    .select('id, role, academy_id')
    .eq('id', callerId)
    .maybeSingle();
  if (profileErr || !profile) return json({ error: 'unauthorized' }, 401);
  if (profile.role !== 'academy_owner' || !profile.academy_id) {
    return json({ error: 'forbidden' }, 403);
  }

  const { data: academy, error: acadErr } = await admin
    .from('academies')
    .select('id, name, status')
    .eq('id', profile.academy_id)
    .maybeSingle();
  if (acadErr || !academy) return json({ error: 'forbidden' }, 403);
  if (academy.status !== 'active') {
    return json({ error: 'academy_suspended' }, 403);
  }

  // 5. Parse student IDs
  let body: { student_id?: unknown; student_ids?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }

  const ids: string[] = Array.isArray(body.student_ids)
    ? body.student_ids.filter((s): s is string => typeof s === 'string')
    : typeof body.student_id === 'string'
      ? [body.student_id]
      : [];

  if (!ids.length || ids.length > 100) {
    return json({ error: 'invalid_request' }, 400);
  }

  // 6. Verify every student belongs to this academy AND is pending
  const { data: targets, error: targetsErr } = await admin
    .from('users')
    .select('id, full_name, status, academy_id, academy_class_id')
    .in('id', ids);
  if (targetsErr) {
    console.error('[approve-student] targets lookup failed:', targetsErr.message);
    return json({ error: 'server_error' }, 500);
  }
  if (!targets || targets.length !== ids.length) {
    return json({ error: 'invalid_request' }, 400);
  }
  const bad = targets.find(
    (t) =>
      t.academy_id !== profile.academy_id ||
      t.status !== 'pending_approval',
  );
  if (bad) {
    return json({ error: 'forbidden' }, 403);
  }

  // 7. Flip all targets to active. We don't use a real transaction (PostgREST
  //    doesn't expose one) but the .in() update is atomic per row at the
  //    database level — partial failure manifests as some-active some-pending,
  //    which the caller can re-approve idempotently if needed.
  const nowIso = new Date().toISOString();
  const { error: updateErr } = await admin
    .from('users')
    .update({
      status:      'active',
      approved_at: nowIso,
      approved_by: callerId,
    })
    .in('id', ids);
  if (updateErr) {
    console.error('[approve-student] update failed:', updateErr.message);
    return json({ error: 'server_error' }, 500);
  }

  // 8. Fetch the matching active keys so the response can carry credentials.
  const { data: keyRows, error: keyErr } = await admin
    .from('secret_keys')
    .select(`
      key,
      student_user_id,
      academy_class:academy_classes (id, grade, name)
    `)
    .in('student_user_id', ids)
    .eq('status', 'active');
  if (keyErr) {
    console.error('[approve-student] keys lookup failed:', keyErr.message);
    return json({ error: 'server_error' }, 500);
  }

  const nameById = new Map(targets.map((t) => [t.id, t.full_name]));

  const credentials = (keyRows ?? []).map((row) => ({
    student_id:   row.student_user_id,
    student_name: nameById.get(row.student_user_id) ?? '',
    key:          row.key,
    class_id:     row.academy_class?.id ?? null,
    class_name:   row.academy_class?.name ?? null,
    class_grade:  row.academy_class?.grade ?? null,
  }));

  return json({
    academy_id:   academy.id,
    academy_name: academy.name,
    approved_count: ids.length,
    credentials,
  });
});
