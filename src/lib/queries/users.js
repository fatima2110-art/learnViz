import { supabase, getSession } from '@/lib/supabase';

/**
 * Fetch the profile row for the currently authenticated user.
 * Returns { data: null, error: null } when no one is signed in (not an error).
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getCurrentProfile() {
  const { session, error: sessionError } = await getSession();
  if (sessionError) return { data: null, error: sessionError };
  if (!session?.user) return { data: null, error: null };

  const { data, error } = await supabase
    .from('users')
    .select('id, email, full_name, role, avatar_url, class_level, created_at, updated_at')
    .eq('id', session.user.id)
    .maybeSingle();

  if (error) {
    console.error('[queries.users] getCurrentProfile failed:', error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Update mutable fields on the current user's profile.
 * Allowed fields: full_name, avatar_url, class_level. Anything else is dropped.
 * @param {{ full_name?: string, avatar_url?: string, class_level?: number }} updates
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function updateProfile(updates) {
  const { session, error: sessionError } = await getSession();
  if (sessionError) return { data: null, error: sessionError };
  if (!session?.user) {
    const error = new Error('Not authenticated');
    console.error('[queries.users] updateProfile failed:', error.message);
    return { data: null, error };
  }

  const allowed = {};
  if ('full_name'   in updates) allowed.full_name   = updates.full_name;
  if ('avatar_url'  in updates) allowed.avatar_url  = updates.avatar_url;
  if ('class_level' in updates) allowed.class_level = updates.class_level;

  const { data, error } = await supabase
    .from('users')
    .update(allowed)
    .eq('id', session.user.id)
    .select()
    .single();

  if (error) {
    console.error('[queries.users] updateProfile failed:', error.message);
    return { data: null, error };
  }
  return { data, error: null };
}
