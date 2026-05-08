import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/components/AuthProvider';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Toaster } from '@/components/ui/Toaster';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AppLayout } from '@/components/layout/AppLayout';

import LandingPage from '@/pages/LandingPage';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Pricing from '@/pages/Pricing';
import Dashboard from '@/pages/Dashboard';
import Progress from '@/pages/Progress';
import Settings from '@/pages/Settings';
import NotFound from '@/pages/NotFound';
import AdminPlaceholder from '@/pages/admin/AdminPlaceholder';

// Phase-5A placeholder for routes wired ahead of their pages — replaced in Phase 5B.
function ComingSoon({ title }) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-12 text-center">
      <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">Coming soon</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
        This view ships in Phase 5B with full content and animations.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public — wrapped in PublicLayout (Navbar + Footer) */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/pricing" element={<Pricing />} />
          </Route>

          {/* Auth pages use their own AuthLayout — no global Navbar/Footer */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected — student app shell (Sidebar + Outlet) */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/subject/:id" element={<ComingSoon title="Subject view" />} />
            <Route path="/chapter/:id" element={<ComingSoon title="Chapter view" />} />
            <Route path="/topic/:id" element={<ComingSoon title="Topic view" />} />
          </Route>

          {/* Protected — admin */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute requireAdmin>
                <AdminPlaceholder />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}
