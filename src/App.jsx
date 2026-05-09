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
import SubjectView from '@/pages/SubjectView';
import ChapterView from '@/pages/ChapterView';
import TopicView from '@/pages/TopicView';
import NotFound from '@/pages/NotFound';
import AdminPlaceholder from '@/pages/admin/AdminPlaceholder';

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
            <Route path="/subject/:id" element={<SubjectView />} />
            <Route path="/chapter/:id" element={<ChapterView />} />
            <Route path="/topic/:id" element={<TopicView />} />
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
