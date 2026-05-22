// Auth helpers shared across login flows.
//
//   • loginWithSecretKey(key)   — invokes the `login-with-secret-key` edge
//                                  function, then sets the returned session
//                                  on the local Supabase client so the rest
//                                  of the app treats the user as signed in.
//   • getPostLoginRedirect(role) — single source of truth for the URL each
//                                  role lands on after a successful sign-in.

import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

const ROLE_HOME = {
  super_admin: '/admin/dashboard',
  academy_owner: '/academy/dashboard',
  student: '/dashboard',
};

export function getPostLoginRedirect(role) {
  return ROLE_HOME[role] ?? '/dashboard';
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
