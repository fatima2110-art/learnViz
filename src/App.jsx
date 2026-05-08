import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/components/AuthProvider';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Toaster } from '@/components/ui/Toaster';
import { PublicLayout } from '@/components/layout/PublicLayout';

import LandingPage from '@/pages/LandingPage';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Pricing from '@/pages/Pricing';
import Dashboard from '@/pages/Dashboard';
import NotFound from '@/pages/NotFound';
import AdminPlaceholder from '@/pages/admin/AdminPlaceholder';

// Phase-1 placeholders for routes wired ahead of their pages — replaced as content lands.
function ComingSoon({ title }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.18em] text-ink-muted">Coming soon</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">{title}</h1>
      </div>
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

          {/* Protected — student */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subject/:id"
            element={
              <ProtectedRoute>
                <ComingSoon title="Subject view" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chapter/:id"
            element={
              <ProtectedRoute>
                <ComingSoon title="Chapter view" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/topic/:id"
            element={
              <ProtectedRoute>
                <ComingSoon title="Topic view" />
              </ProtectedRoute>
            }
          />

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
