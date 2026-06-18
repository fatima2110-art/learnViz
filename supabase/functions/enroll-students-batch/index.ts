// ============================================================================
// supabase/functions/enroll-students-batch/index.ts
// PTB Visual Learning Platform — Academy lump-sum batch enrollment
// ----------------------------------------------------------------------------
// An academy_owner enrolls one OR many students on their behalf, using each
// student's REAL email. The whole batch is covered by ONE payment screenshot and
// is later approved/rejected as a unit by a super_admin (approve_batch RPC),
// which is when the secret keys are minted — exactly like individual students.
//
// This is the unified individual path, not the legacy synthetic-email path:
//   • REAL email per student (no @students.visiolab.local).
//   • NO secret_key_auth row, NO password the student ever uses.
//   • NO secret key generated here — keys are issued on approval.
//
// Flow:
//   1. Authenticate caller via JWT; require role='academy_owner' AND the OWNER's
//      approval_status='active'. Else 401/403.
//   2. Derive academy_id from the caller — never trust a client value.
//   3. Validate the payload: students[] + payment_proof_path. Each student:
//      full_name, email (well-formed + unique in-batch and vs existing users),
//      class_id (must belong to the caller's academy), age?, city?.
//   4. Create ONE enrollment_batches row (pending_payment, student_count=N).
//   5. For each student: create a real auth user (email_confirm=true, random
//      unguessable password) + insert public.users (role='student',
//      approval_status='pending_payment', academy_id, class, grade, batch_id).
//   6. Idempotent rollback: on ANY failure, delete every auth user created in
//      this call (cascades the users row) and delete the batch row.
//   7. Return { batch_id, student_count, students:[{id, full_name, email, class}] }.
//
// Deploy:  supabase functions deploy enroll-students-batch
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const MAX_BATCH = 200;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

// Random, unguessable password the student never sees or uses. Login is
// secret-key only (magiclink mint), so this just satisfies createUser.
function randomPassword(): string {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return btoa(String.fromCharCode(...arr)).replace(/[/+=]/g, '');
}

interface IncomingStudent {
  full_name?: unknown;
  email?: unknown;
  class_id?: unknown;
  age?: unknown;
  city?: unknown;
  phone?: unknown;
}

interface CleanStudent {
  full_name: string;
  email: string;
  class_id: string;
  grade: number;
  age: number | null;
  city: string | null;
  phone: string | null;
}

// ── Handler ─────────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  try {
  // 1. Env
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE) {
    console.error('[enroll-students-batch] missing env vars');
    return json({ error: 'server_error', stage: 'env', detail: 'missing SUPABASE_URL or SERVICE_ROLE' }, 500);
  }

  // 2. Admin (service-role) client for both auth verification and the work.
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 3. Authenticate the caller. Extract the bearer token and verify it
  //    explicitly — getUser(token) validates against the auth server and does
  //    NOT depend on a client-side session (which we deliberately don't keep).
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return json({ error: 'unauthorized', stage: 'no_auth_header' }, 401);
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  const { data: callerData, error: callerErr } = await admin.auth.getUser(token);
  if (callerErr || !callerData?.user) {
    return json({ error: 'unauthorized', stage: 'getuser_failed', detail: callerErr?.message }, 401);
  }
  const callerId = callerData.user.id;

  // 4. Caller must be an ACTIVE academy_owner.
  const { data: profile, error: profileErr } = await admin
    .from('users')
    .select('id, role, academy_id, approval_status')
    .eq('id', callerId)
    .maybeSingle();
  if (profileErr || !profile) {
    return json({ error: 'unauthorized', stage: 'no_profile', detail: profileErr?.message }, 401);
  }
  if (profile.role !== 'academy_owner' || !profile.academy_id) {
    return json({ error: 'forbidden', stage: 'role_check', detail: `role=${profile.role}, academy_id=${profile.academy_id ?? 'null'}` }, 403);
  }
  if (profile.approval_status !== 'active') {
    return json({ error: 'owner_not_active', stage: 'owner_status', detail: `approval_status=${profile.approval_status}` }, 403);
  }
  const academyId = profile.academy_id;

  // 5. Parse body
  let body: { students?: unknown; payment_proof_path?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }

  const paymentProofPath =
    typeof body.payment_proof_path === 'string' ? body.payment_proof_path.trim() : '';
  if (!paymentProofPath) {
    return json({ error: 'invalid_request', field: 'payment_proof_path' }, 400);
  }

  const rawStudents = Array.isArray(body.students) ? (body.students as IncomingStudent[]) : null;
  if (!rawStudents || rawStudents.length === 0) {
    return json({ error: 'invalid_request', field: 'students' }, 400);
  }
  if (rawStudents.length > MAX_BATCH) {
    return json({ error: 'batch_too_large', max: MAX_BATCH }, 400);
  }

  // 6. Load this academy's classes once → grade lookup + ownership check.
  const { data: classRows, error: classErr } = await admin
    .from('academy_classes')
    .select('id, grade, name')
    .eq('academy_id', academyId);
  if (classErr) {
    console.error('[enroll-students-batch] classes load failed:', classErr.message);
    return json({ error: 'server_error', stage: 'classes_load', detail: classErr.message }, 500);
  }
  const classMap = new Map(
    (classRows ?? []).map((c) => [c.id as string, { grade: c.grade as number, name: c.name as string }]),
  );

  // 7. Validate every student up-front (no auth users created yet).
  const clean: CleanStudent[] = [];
  const seenEmails = new Set<string>();
  const rowErrors: { index: number; field: string }[] = [];

  rawStudents.forEach((s, i) => {
    const fullName = typeof s.full_name === 'string' ? s.full_name.trim() : '';
    const email    = typeof s.email === 'string' ? s.email.trim().toLowerCase() : '';
    const classId  = typeof s.class_id === 'string' ? s.class_id.trim() : '';
    const city     = typeof s.city === 'string' && s.city.trim() ? s.city.trim() : null;
    const phone    = typeof s.phone === 'string' && s.phone.trim() ? s.phone.trim() : null;

    let age: number | null = null;
    if (s.age !== undefined && s.age !== null && s.age !== '') {
      const n = Number(s.age);
      if (!Number.isInteger(n) || n < 5 || n > 120) {
        rowErrors.push({ index: i, field: 'age' });
      } else {
        age = n;
      }
    }

    if (fullName.length < 2 || fullName.length > 80) rowErrors.push({ index: i, field: 'full_name' });
    if (!EMAIL_RE.test(email)) {
      rowErrors.push({ index: i, field: 'email' });
    } else if (seenEmails.has(email)) {
      rowErrors.push({ index: i, field: 'email_duplicate' });
    } else {
      seenEmails.add(email);
    }

    const cls = classMap.get(classId);
    if (!cls) rowErrors.push({ index: i, field: 'class_id' });

    clean.push({ full_name: fullName, email, class_id: classId, grade: cls?.grade ?? 0, age, city, phone });
  });

  if (rowErrors.length > 0) {
    return json({ error: 'validation_failed', rows: rowErrors }, 400);
  }

  // 8. Reject emails that already belong to an existing account.
  const { data: existing, error: existErr } = await admin
    .from('users')
    .select('email')
    .in('email', [...seenEmails]);
  if (existErr) {
    console.error('[enroll-students-batch] existing-email check failed:', existErr.message);
    return json({ error: 'server_error', stage: 'email_check', detail: existErr.message }, 500);
  }
  if (existing && existing.length > 0) {
    const taken = new Set(existing.map((u) => (u.email as string).toLowerCase()));
    const rows = clean
      .map((c, i) => ({ i, taken: taken.has(c.email) }))
      .filter((r) => r.taken)
      .map((r) => ({ index: r.i, field: 'email_taken' }));
    return json({ error: 'validation_failed', rows }, 400);
  }

  // 9. Create the batch row first (so students can reference it).
  const { data: batchRow, error: batchErr } = await admin
    .from('enrollment_batches')
    .insert({
      academy_id:         academyId,
      created_by:         callerId,
      payment_proof_path: paymentProofPath,
      approval_status:    'pending_payment',
      student_count:      clean.length,
    })
    .select('id')
    .single();
  if (batchErr || !batchRow) {
    console.error('[enroll-students-batch] batch insert failed:', batchErr?.message);
    return json({ error: 'server_error', stage: 'batch_insert', detail: batchErr?.message }, 500);
  }
  const batchId = batchRow.id as string;

  // 10. Create auth users + public.users rows, tracking everything for rollback.
  const createdAuthIds: string[] = [];
  const created: { id: string; full_name: string; email: string; class: string }[] = [];

  const rollback = async (label: string, err?: unknown) => {
    if (err) console.error(`[enroll-students-batch] ${label}:`, err);
    for (const id of createdAuthIds) {
      try { await admin.auth.admin.deleteUser(id); } catch (_) { /* best-effort; cascades users */ }
    }
    try { await admin.from('enrollment_batches').delete().eq('id', batchId); } catch (_) { /* best-effort */ }
  };

  for (const st of clean) {
    const { data: authData, error: createUserErr } = await admin.auth.admin.createUser({
      email: st.email,
      password: randomPassword(),
      email_confirm: true,
    });
    if (createUserErr || !authData?.user) {
      await rollback('createUser failed', createUserErr?.message);
      return json({ error: 'server_error', stage: 'create_user', detail: createUserErr?.message }, 500);
    }
    const uid = authData.user.id;
    createdAuthIds.push(uid);

    const { error: userErr } = await admin.from('users').insert({
      id:               uid,
      email:            st.email,
      full_name:        st.full_name,
      role:             'student',
      approval_status:  'pending_payment',
      academy_id:       academyId,
      academy_class_id: st.class_id,
      batch_id:         batchId,
      grade:            st.grade,
      class_level:      st.grade,
      age:              st.age,
      city:             st.city,
      phone:            st.phone,
    });
    if (userErr) {
      await rollback('users insert failed', userErr.message);
      return json({ error: 'server_error', stage: 'users_insert', detail: userErr.message }, 500);
    }

    const cls = classMap.get(st.class_id);
    created.push({
      id: uid,
      full_name: st.full_name,
      email: st.email,
      class: cls ? `Class ${cls.grade} · ${cls.name}` : '',
    });
  }

  // 11. Success — keys are NOT issued yet; super_admin approval (approve_batch)
  //     mints them for the whole batch at once.
  return json({
    batch_id: batchId,
    student_count: created.length,
    students: created,
  });
  } catch (e) {
    // Catch-all so the browser sees the real cause instead of a generic 500.
    const detail = e instanceof Error ? e.message : String(e);
    console.error('[enroll-students-batch] unhandled exception:', detail);
    return json({ error: 'server_error', stage: 'unhandled', detail }, 500);
  }
});
