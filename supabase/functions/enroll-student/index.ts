// ============================================================================
// supabase/functions/enroll-student/index.ts
// PTB Visual Learning Platform — Academy-side student enrollment
// ----------------------------------------------------------------------------
// Flow (called by academy_owner from the Students page):
//   1. Authenticate the caller via their JWT (passed in the Authorization
//      header) and verify they are an academy_owner of an ACTIVE academy.
//   2. Validate the payload: { full_name, class_id, phone? }.
//   3. Confirm the target class belongs to the caller's academy.
//   4. Generate a 16-char alphanumeric secret key with collision retry.
//   5. Create a synthetic Supabase auth user (UUID-based email + random pw).
//   6. Insert into public.users with status='pending_approval'.
//   7. Insert into public.secret_keys (status='active' — the key is real, just
//      unusable until step 8 flips the user to active).
//   8. Insert into public.secret_key_auth (synthetic email + plaintext pw).
//   9. Return { student_id, student_name, class_name, class_grade } — NO key
//      in the response; the key is revealed only after approval.
//
// SECURITY NOTES:
//   • service_role bypasses RLS — we re-implement authz manually:
//       (a) JWT must decode to a known user_id
//       (b) That user must be role='academy_owner' with an academy_id set
//       (c) That academy must be status='active' (suspended owners can't
//           enroll new students until reinstated)
//       (d) The target class.academy_id must equal the caller's academy_id
//   • Rollback strategy: if any step after the auth.admin.createUser call
//     fails, we delete the auth user we just created so we don't leave
//     orphan auth.users rows.
//
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

// ── Key + password generation ───────────────────────────────────────────────

// Crockford-style alphabet. Matches src/lib/keyGenerator.js — keep them in sync.
const KEY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const KEY_LENGTH = 16;

function generateKey(): string {
  const arr = new Uint8Array(KEY_LENGTH);
  crypto.getRandomValues(arr);
  let key = '';
  for (let i = 0; i < KEY_LENGTH; i++) {
    key += KEY_ALPHABET[arr[i] % KEY_ALPHABET.length];
  }
  return key;
}

function generatePassword(): string {
  // 24 raw bytes → 32-ish base64 characters; we strip non-URL-safe symbols
  // so the password is comfortably storable as plaintext in our DB column.
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return btoa(String.fromCharCode(...arr)).replace(/[/+=]/g, '');
}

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
    console.error('[enroll-student] missing env vars');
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

  // 3. Admin client (service-role; bypasses RLS) for the bulk of the work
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

  // 5. Parse and validate body
  let body: { full_name?: unknown; class_id?: unknown; phone?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }

  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const classId  = typeof body.class_id  === 'string' ? body.class_id.trim()  : '';
  const phone    = typeof body.phone     === 'string' ? body.phone.trim()     : null;

  if (fullName.length < 2 || fullName.length > 80) {
    return json({ error: 'invalid_request', field: 'full_name' }, 400);
  }
  if (!classId) {
    return json({ error: 'invalid_request', field: 'class_id' }, 400);
  }

  // 6. Confirm the target class belongs to the caller's academy
  const { data: classRow, error: classErr } = await admin
    .from('academy_classes')
    .select('id, grade, name, academy_id')
    .eq('id', classId)
    .maybeSingle();
  if (classErr || !classRow) {
    return json({ error: 'invalid_request', field: 'class_id' }, 400);
  }
  if (classRow.academy_id !== profile.academy_id) {
    return json({ error: 'forbidden' }, 403);
  }

  // 7. Generate a unique secret key. Collision is astronomically unlikely
  //    (32^16 ≈ 10^24 keyspace) but we retry on the off-chance.
  let key = generateKey();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: existing } = await admin
      .from('secret_keys')
      .select('id', { head: true })
      .eq('key', key)
      .maybeSingle();
    if (!existing) break;
    key = generateKey();
  }

  // 8. Create the synthetic auth user. We use a uuid-based email so no two
  //    students ever collide on Supabase's UNIQUE(email) auth constraint.
  const password = generatePassword();
  const syntheticEmail = `${crypto.randomUUID()}@students.visiolab.local`;

  const { data: authData, error: createUserErr } =
    await admin.auth.admin.createUser({
      email: syntheticEmail,
      password,
      email_confirm: true,    // skip email-confirmation flow; this is internal
    });
  if (createUserErr || !authData?.user) {
    console.error('[enroll-student] createUser failed:', createUserErr?.message);
    return json({ error: 'server_error' }, 500);
  }
  const studentUserId = authData.user.id;

  // 9. Helper for rollback
  const rollback = async (label: string, err?: unknown) => {
    if (err) console.error(`[enroll-student] ${label}:`, err);
    try { await admin.auth.admin.deleteUser(studentUserId); } catch (_) { /* best-effort */ }
  };

  // 10. Insert public.users (pending_approval — the academy owner must
  //     explicitly flip them to active before they can log in).
  const { error: userErr } = await admin.from('users').insert({
    id:               studentUserId,
    email:            syntheticEmail,
    full_name:        fullName,
    phone:            phone || null,
    role:             'student',
    academy_id:       profile.academy_id,
    academy_class_id: classId,
    grade:            classRow.grade,
    class_level:      classRow.grade,
    status:           'pending_approval',
  });
  if (userErr) {
    await rollback('users insert failed', userErr.message);
    return json({ error: 'server_error' }, 500);
  }

  // 11. Insert secret_keys (status='active' from day one — the user's status
  //     gates login, not the key's status).
  const { data: keyRow, error: keyInsertErr } = await admin
    .from('secret_keys')
    .insert({
      key,
      academy_id:       profile.academy_id,
      academy_class_id: classId,
      student_user_id:  studentUserId,
      status:           'active',
    })
    .select('id')
    .single();
  if (keyInsertErr) {
    // Cascade should clean the users row when the auth user is deleted, but
    // we delete explicitly to be safe.
    await admin.from('users').delete().eq('id', studentUserId);
    await rollback('secret_keys insert failed', keyInsertErr.message);
    return json({ error: 'server_error' }, 500);
  }

  // 12. Insert secret_key_auth — stores the synthetic email + plaintext pw
  //     so login-with-secret-key can call signInWithPassword later.
  const { error: authInsertErr } = await admin.from('secret_key_auth').insert({
    secret_key_id:      keyRow.id,
    auth_email:         syntheticEmail,
    auth_password_hash: password,
  });
  if (authInsertErr) {
    await admin.from('secret_keys').delete().eq('id', keyRow.id);
    await admin.from('users').delete().eq('id', studentUserId);
    await rollback('secret_key_auth insert failed', authInsertErr.message);
    return json({ error: 'server_error' }, 500);
  }

  // 13. Success. NO secret key in the response — the owner only sees it
  //     after explicitly approving the student.
  return json({
    student_id:   studentUserId,
    student_name: fullName,
    class_id:     classRow.id,
    class_name:   classRow.name,
    class_grade:  classRow.grade,
  });
});
