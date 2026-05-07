import { useAuthStore } from '@/store/authStore';

/**
 * Convenience hook returning the entire auth state and actions.
 * Use a selector for performance when you only need a slice:
 *   const user = useAuthStore((s) => s.user);
 */
export function useAuth() {
  return useAuthStore();
}
