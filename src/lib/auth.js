// Auth helpers shared across login flows.
//
// Two responsibilities, deliberately tiny:
//   1. `loginWithSecretKey(key)`   — placeholder for the academy-student flow.
//      The real implementation will land in the next step (Supabase Edge
//      Function that maps a secret_keys row → an auth.users session). For now
//      it returns a friendly error so the UI can wire up its error state.
//   2. `getPostLoginRedirect(role)` — single source of truth for where each
//      role lands after a successful sign-in. Used by LoginPage and any
//      future place that needs the same routing rules.

const ROLE_HOME = {
  super_admin: '/admin/dashboard',
  academy_owner: '/academy/dashboard',
  student: '/dashboard',
};

export function getPostLoginRedirect(role) {
  return ROLE_HOME[role] ?? '/dashboard';
}

export async function loginWithSecretKey(key) {
  console.warn('[auth] loginWithSecretKey placeholder hit — edge function not yet deployed.');
  return {
    error: {
      message:
        'Secret-key sign-in is being set up. Please use your email and password for now, or contact your academy.',
    },
  };
}
