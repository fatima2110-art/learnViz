import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    '[supabase] Missing required environment variables.\n' +
      '         Expected VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.\n' +
      '         Copy `.env.example` to `.env`, fill in the values from your\n' +
      '         Supabase project (Settings → API), and restart `npm run dev`.',
  );
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error('[supabase] getSession failed:', error.message);
    return { session: null, error };
  }
  return { session: data.session, error: null };
}
