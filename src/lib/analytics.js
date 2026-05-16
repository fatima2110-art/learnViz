import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

function getSessionId() {
  let id = sessionStorage.getItem('ptb_session_id');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('ptb_session_id', id);
  }
  return id;
}

/**
 * Fire-and-forget analytics event insert.
 * Failures are silently swallowed so analytics never breaks the UI.
 * Admin visits are intentionally excluded so dashboards reflect real student activity.
 */
export async function logEvent(eventType, metadata = {}) {
  try {
    if (useAuthStore.getState().isAdmin) return;
    const { data: { session } } = await supabase.auth.getSession();
    await supabase.from('analytics_events').insert({
      user_id: session?.user?.id ?? null,
      topic_id: metadata.topic_id ?? null,
      event_type: eventType,
      metadata,
      session_id: getSessionId(),
    });
  } catch {
    // intentionally silent
  }
}
