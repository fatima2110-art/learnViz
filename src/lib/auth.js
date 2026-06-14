// Auth helpers shared across login flows.
//
//   • loginWithSecretKey(key)        — invokes the `login-with-secret-key` edge
//                                      function, then sets the returned session
//                                      on the local Supabase client.
//   • signUpAcademyOwner(fields)     — creates auth user + users row + academies
//                                      row atomically; auto signs in on success.
//   • signUpStudentIndividual(fields)— creates a student account with
//                                      status='pending_approval'.
//   • getPostLoginRedirect(profile, academy)
//                                    — single source of truth for post-login URL.

import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

// Centralised post-login routing. Reads the whole profile + academy so a single
// call covers role, individual-student approval state, and academy suspension.
//
// Order of checks matters:
//   1. super_admin            → admin dashboard, no status gate
//   2. academy_owner suspended → suspended screen
//   3. academy_owner active    → academy dashboard
//   4. student suspended       → suspended screen
//   5. student pending         → pending-approval screen
//   6. student active          → /dashboard
//   7. unknown role            → /dashboard (safe fallback)
export function getPostLoginRedirect(profile, academy = null) {
  const role         = profile?.role ?? null;
  const userStatus   = profile?.status ?? 'active';
  const academyStatus = academy?.status ?? null;

  if (role === 'super_admin') return '/admin/dashboard';

  if (role === 'academy_owner') {
    return academyStatus === 'suspended' ? '/account/suspended' : '/academy/dashboard';
  }

  if (role === 'student') {
    if (userStatus === 'suspended')        return '/account/suspended';
    if (userStatus === 'pending_approval') return '/student/pending';
    return '/dashboard';
  }

  return '/dashboard';
}

// Whether a saved deep-link (e.g. location.state.from) belongs to this user's
// role area. Used after login so a stale link can never drop a user into
// another role's shell — mirrors the route guards in App.jsx.
//   /admin/*   → super_admin only
//   /academy/* → academy_owner only
//   anything else (student app shell) → student only
export function isPathAllowedForRole(role, path) {
  if (!path) return false;
  if (path.startsWith('/admin'))   return role === 'super_admin';
  if (path.startsWith('/academy')) return role === 'academy_owner';
  return role === 'student';
}

const KEY_PATTERN = /^[A-Z0-9]{16}$/;

// Map the edge function's `error` codes onto messages a 14-year-old would
// understand. Keep this small and stable — adding codes here without adding
// them to the edge function is a recipe for stale error UX.
function messageForCode(code) {
  switch (code) {
    case 'invalid_key':
      return 'Invalid key. Please check and try again.';
    case 'key_revoked':
      return 'This key has been revoked. Please contact your academy.';
    case 'account_pending':
      return "Your account isn't activated yet. Please ask your academy to approve you.";
    case 'account_suspended':
      return 'Your account has been deactivated. Please contact your academy.';
    case 'rate_limited':
      return 'Too many attempts. Please try again in 15 minutes.';
    case 'invalid_request':
    case 'method_not_allowed':
      return 'Something went wrong sending your request. Please try again.';
    case 'server_error':
    default:
      return 'We hit a snag signing you in. Please try again shortly.';
  }
}

async function readErrorCode(error) {
  // supabase-js wraps non-2xx responses in FunctionsHttpError with the raw
  // Response on `context`. Try to extract the JSON body so we can map the
  // server's `error` code to a friendly message.
  try {
    const body = await error?.context?.json?.();
    if (body && typeof body.error === 'string') return body.error;
  } catch {
    /* swallow — fall through to generic */
  }
  return 'server_error';
}

export async function loginWithSecretKey(key) {
  const normalized = String(key ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!KEY_PATTERN.test(normalized)) {
    return { error: { message: messageForCode('invalid_key') } };
  }

  const { data, error } = await supabase.functions.invoke('login-with-secret-key', {
    body: { key: normalized },
  });

  if (error) {
    const code = await readErrorCode(error);
    return { error: { message: messageForCode(code) } };
  }
  if (data?.error) {
    return { error: { message: messageForCode(data.error) } };
  }
  if (!data?.access_token || !data?.refresh_token) {
    return { error: { message: messageForCode('server_error') } };
  }

  const { error: setErr } = await supabase.auth.setSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
  });
  if (setErr) {
    return { error: { message: setErr.message || messageForCode('server_error') } };
  }

  // Hydrate the auth store before returning so callers can read profile.role
  // for routing. The AuthProvider's onAuthStateChange listener will also
  // fire refreshSession asynchronously; awaiting here makes the contract
  // match the email signIn action (store is populated by the time we resolve).
  await useAuthStore.getState().refreshSession();

  return { error: null };
}

// ── Academy owner self-signup ─────────────────────────────────────────────────
// Three-step atomic flow (within the limits of client-side Supabase):
//   1. Create auth.users entry via signUp
//   2. Insert public.users row with role='academy_owner'
//   3. Insert public.academies row → get academy.id → patch users.academy_id
// All inserts run under the new user's authenticated session so RLS applies
// (INSERT policies on both tables allow owner_user_id = auth.uid()).
//
// needsEmailConfirmation: true means Supabase sent a confirmation email and
// there is no active session yet. In that case the caller should show a
// "check your email" message and skip the dashboard redirect.
export async function signUpAcademyOwner({
  ownerEmail,
  password,
  ownerFullName,
  academyName,
  contactEmail,
  contactPhone,
  city,
  description,
}) {
  // Step 1 — create auth user
  const { data: authData, error: authErr } = await supabase.auth.signUp({
    email: ownerEmail,
    password,
  });
  if (authErr) {
    return { error: { message: authErr.message } };
  }

  const userId = authData.user?.id;
  if (!userId) {
    return { error: { message: 'Signup failed. Please try again.' } };
  }

  // If email confirmation is required the session is null and the inserts
  // below would fail (no auth context for RLS). Surface as a recoverable state.
  const hasSession = !!authData.session;
  if (!hasSession) {
    return { error: null, needsEmailConfirmation: true };
  }

  // Step 2 — create the public.users profile row
  const { error: profileErr } = await supabase.from('users').insert({
    id: userId,
    email: ownerEmail,
    full_name: ownerFullName,
    role: 'academy_owner',
  });
  if (profileErr) {
    return { error: { message: profileErr.message } };
  }

  // Step 3a — create the academies row
  const { data: academy, error: acadErr } = await supabase
    .from('academies')
    .insert({
      name: academyName,
      owner_user_id: userId,
      contact_email: contactEmail,
      contact_phone: contactPhone,
      city: city || null,
      description: description || null,
      status: 'active',
    })
    .select('id')
    .single();

  if (acadErr) {
    return { error: { message: acadErr.message } };
  }

  // Step 3b — back-link users.academy_id so get_my_academy_id() works
  const { error: linkErr } = await supabase
    .from('users')
    .update({ academy_id: academy.id })
    .eq('id', userId);

  if (linkErr) {
    return { error: { message: linkErr.message } };
  }

  // Hydrate the store so profile.role + academy.status are readable immediately
  await useAuthStore.getState().refreshSession();

  return { error: null, needsEmailConfirmation: false };
}


// ── Individual student self-signup ────────────────────────────────────────────
// Public, no academy affiliation. Lands in status='pending_approval' until a
// super_admin flips the row. Auto sign-in is fine even while pending — the
// pending screen is the only place they can reach (post-login redirect routes
// them there, RLS blocks everything else).
export async function signUpStudentIndividual({
  email,
  password,
  fullName,
  phone,
  grade,
  city,
}) {
  const { data: authData, error: authErr } = await supabase.auth.signUp({
    email,
    password,
  });
  if (authErr) {
    return { error: { message: authErr.message } };
  }

  const userId = authData.user?.id;
  if (!userId) {
    return { error: { message: 'Signup failed. Please try again.' } };
  }

  if (!authData.session) {
    return { error: null, needsEmailConfirmation: true };
  }

  // class_level is the legacy v1.0 column; we mirror grade into it so existing
  // student-facing queries that filter on class_level keep working.
  const { error: profileErr } = await supabase.from('users').insert({
    id: userId,
    email,
    full_name: fullName,
    phone: phone || null,
    role: 'student',
    grade,
    class_level: grade,
    city: city || null,
    status: 'pending_approval',
  });
  if (profileErr) {
    return { error: { message: profileErr.message } };
  }

  await useAuthStore.getState().refreshSession();

  return { error: null, needsEmailConfirmation: false };
}
