import { useAuthStore } from '@/store/authStore';

/**
 * Subscription-aware access control, mirroring Blueprint §3.3.
 *
 *   const { isAdmin, isPremium, canView } = useAccess();
 *   if (!canView(topic)) showPaywall();
 */
export function useAccess() {
  const profile = useAuthStore((s) => s.profile);
  const subscription = useAuthStore((s) => s.subscription);

  const isPremium =
    subscription?.plan_type !== 'free' &&
    subscription?.status === 'active' &&
    !!subscription?.expires_at &&
    new Date(subscription.expires_at) > new Date();

  const isAdmin = profile?.role === 'admin';

  function canView(topic) {
    if (!topic) return false;
    if (!topic.is_premium) return true;
    if (isAdmin || isPremium) return true;
    return false;
  }

  return { isPremium, isAdmin, canView };
}
