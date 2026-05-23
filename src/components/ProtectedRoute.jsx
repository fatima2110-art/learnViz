import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Spinner } from '@/components/ui/Spinner';

// ProtectedRoute
// ──────────────
// Gates a route on authentication and (optionally) role membership.
//
//   <ProtectedRoute>                          — any signed-in user
//   <ProtectedRoute requireAdmin>             — legacy alias for requiredRole="super_admin"
//   <ProtectedRoute requiredRole="super_admin">
//   <ProtectedRoute requiredRole={['super_admin','academy_owner']}>
//
// Role mismatch sends the user to a sensible home for their actual role rather
// than always /dashboard — an academy_owner who hits an admin route lands on
// their own dashboard, not a student page they have no business on.
export function ProtectedRoute({ children, requireAdmin = false, requiredRole = null }) {
  const user     = useAuthStore((s) => s.user);
  const profile  = useAuthStore((s) => s.profile);
  const loading  = useAuthStore((s) => s.loading);
  const location = useLocation();

  // Normalise: requireAdmin is shorthand for super_admin
  const required = requireAdmin ? ['super_admin'] : toArray(requiredRole);

  const role          = profile?.role ?? null;
  const roleMismatch  = !loading && !!user && required.length > 0 && !required.includes(role);

  useEffect(() => {
    if (roleMismatch) toast.error('You do not have access to that page.');
  }, [roleMismatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roleMismatch) {
    return <Navigate to={homeForRole(role)} replace />;
  }

  return children;
}

function toArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

function homeForRole(role) {
  if (role === 'super_admin')   return '/admin/dashboard';
  if (role === 'academy_owner') return '/academy/dashboard';
  return '/dashboard';
}

export default ProtectedRoute;
