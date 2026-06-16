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
  const academy  = useAuthStore((s) => s.academy);
  const loading  = useAuthStore((s) => s.loading);
  const location = useLocation();

  // Normalise: requireAdmin is shorthand for super_admin
  const required = requireAdmin ? ['super_admin'] : toArray(requiredRole);

  const role         = profile?.role ?? null;
  const roleMismatch = !loading && !!user && required.length > 0 && !required.includes(role);

  // Bail-out states for academy_owners whose account is no longer live.
  // We do NOT block on the /account/suspended route itself (the user has to
  // be able to land there) — only on every other authed route.
  const onSuspendedScreen = location.pathname === '/account/suspended';
  const academySuspended  =
    !loading &&
    !!user &&
    role === 'academy_owner' &&
    academy?.status === 'suspended' &&
    !onSuspendedScreen;

  // Unified payment-approval gate (migration 008). Any logged-in user whose
  // approval_status is not 'active' (pending_payment / rejected) is held on the
  // /approval-status screen and cannot reach a dashboard. Legacy accounts were
  // back-filled to 'active', so they pass through untouched.
  const onApprovalScreen = location.pathname === '/approval-status';
  const approvalGate =
    !loading &&
    !!user &&
    !!profile?.approval_status &&
    profile.approval_status !== 'active' &&
    !onApprovalScreen;

  // Individual students stuck in the approval queue may only see the pending
  // screen and the suspended screen (when applicable). Anything else punts
  // them back to the pending screen so they don't see half-rendered UI.
  const studentPendingRedirect =
    !loading &&
    !!user &&
    role === 'student' &&
    profile?.status === 'pending_approval' &&
    !['/student/pending', '/account/suspended'].includes(location.pathname);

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

  if (academySuspended) {
    return <Navigate to="/account/suspended" replace />;
  }

  if (approvalGate) {
    return <Navigate to="/approval-status" replace />;
  }

  if (studentPendingRedirect) {
    return <Navigate to="/student/pending" replace />;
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
  if (role === 'student')       return '/dashboard';
  // Authenticated but no/unknown role — can't place them in any shell. Send to
  // login rather than a guarded route (which would bounce back here forever).
  return '/login';
}

export default ProtectedRoute;
