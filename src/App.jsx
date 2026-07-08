import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/components/AuthProvider';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Toaster } from '@/components/ui/Toaster';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AppLayout } from '@/components/layout/AppLayout';
import AdminLayout from '@/pages/admin/AdminLayout';
import { logEvent } from '@/lib/analytics';

import LandingPage from '@/pages/LandingPage';
import UnifiedLogin from '@/pages/auth/UnifiedLogin';
import AdminLoginPage from '@/pages/auth/AdminLoginPage';
import SignupChooser from '@/pages/auth/SignupChooser';
import AcademySignup from '@/pages/auth/AcademySignup';
import InstituteSignup from '@/pages/auth/InstituteSignup';
import IndividualSignup from '@/pages/auth/IndividualSignup';
import AcademyWelcome from '@/pages/auth/AcademyWelcome';
import StudentSignup from '@/pages/auth/StudentSignup';
import PendingApproval from '@/pages/student/PendingApproval';
import Register from '@/pages/Register';
import Pricing from '@/pages/Pricing';
import About from '@/pages/About';
import SuspendedAccount from '@/pages/account/SuspendedAccount';
import ApprovalStatusScreen from '@/pages/account/ApprovalStatusScreen';
import Dashboard from '@/pages/Dashboard';
import Progress from '@/pages/Progress';
import Profile from '@/pages/Profile';
import Settings from '@/pages/Settings';
import SubjectView from '@/pages/SubjectView';
import ChapterView from '@/pages/ChapterView';
import TopicView from '@/pages/TopicView';
import NotFound from '@/pages/NotFound';

// engine2 (NEW additive animation engine) — separate student route, coexists
// with the existing /topic/:id page above.
import LearnPage2 from '@/engine2/student/LearnPage2';

// Simulation engine (variable-driven live models) — standalone preview page.
import SimulationLab from '@/pages/SimulationLab';
import GenerateSimulationPage from '@/pages/admin/GenerateSimulationPage';
import ManageSimulationsPage from '@/pages/admin/ManageSimulationsPage';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import AcademiesPage from '@/pages/admin/AcademiesPage';

import AcademyLayout from '@/pages/academy/AcademyLayout';
import AcademyDashboard from '@/pages/academy/AcademyDashboard';
import ClassesPage from '@/pages/academy/ClassesPage';
import EnrollStudentsPage from '@/pages/academy/EnrollStudentsPage';
import MyStudentsPage from '@/pages/academy/MyStudentsPage';
import AcademyPendingStudentsPage from '@/pages/academy/AcademyPendingStudentsPage';
import SecretKeysPage from '@/pages/academy/SecretKeysPage';
import SettingsPage from '@/pages/academy/SettingsPage';
import SubjectManager from '@/pages/admin/content/SubjectManager';
import ChapterManager from '@/pages/admin/content/ChapterManager';
import TopicEditor from '@/pages/admin/content/TopicEditor';
import UserManager from '@/pages/admin/UserManager';
import SubscriptionManager from '@/pages/admin/SubscriptionManager';
import AnalyticsPanel from '@/pages/admin/AnalyticsPanel';
import GradeRequests from '@/pages/admin/GradeRequests';
import AnimationStudioPage from '@/pages/admin/AnimationStudioPage';
import ManageAnimationsPage from '@/pages/admin/ManageAnimationsPage';

// ── Offline banner ────────────────────────────────────────────────────────────

function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-[200] bg-accent-warm px-4 py-2 text-center text-sm font-medium text-white shadow-md"
    >
      You're offline. Some features may not work.
    </div>
  );
}

// ── Page-view analytics tracker ───────────────────────────────────────────────

function RouteTracker() {
  const location = useLocation();
  useEffect(() => {
    logEvent('page_view', { path: location.pathname });
  }, [location.pathname]);
  return null;
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
      <BrowserRouter>
        <AuthProvider>
          <OfflineBanner />
          <Routes>
            {/* Public — wrapped in PublicLayout (Navbar + Footer) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/about" element={<About />} />
            </Route>

            {/* Auth pages use their own AuthLayout — no global Navbar/Footer */}
            <Route path="/login" element={<UnifiedLogin />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/register" element={<Navigate to="/signup" replace />} />
            <Route path="/signup" element={<SignupChooser />} />
            <Route path="/signup/academy" element={<AcademySignup />} />
            <Route path="/signup/institute" element={<InstituteSignup />} />
            <Route path="/signup/student" element={<StudentSignup />} />
            <Route path="/signup/individual" element={<IndividualSignup />} />

            {/* engine2 (NEW) — standalone student preview route. Additive; the
                existing /topic/:id route is untouched. */}
            <Route path="/learn/:topicId" element={<LearnPage2 />} />

            {/* Simulation engine — standalone preview route */}
            <Route path="/sim/:simId" element={<SimulationLab />} />

            {/* Dev-only: unguarded preview of the sim generator flow so the full
                authoring loop can be driven without super_admin auth. Stripped
                from production builds by the import.meta.env.DEV guard. */}
            {import.meta.env.DEV && (
              <Route path="/dev/generate-sim" element={<GenerateSimulationPage />} />
            )}

            {/* Protected — standalone full-screen pages (no app shell) */}
            <Route path="/academy/welcome" element={<ProtectedRoute><AcademyWelcome /></ProtectedRoute>} />
            <Route path="/account/suspended" element={<ProtectedRoute><SuspendedAccount /></ProtectedRoute>} />
            <Route path="/approval-status" element={<ProtectedRoute><ApprovalStatusScreen /></ProtectedRoute>} />
            <Route path="/student/pending" element={<ProtectedRoute><PendingApproval /></ProtectedRoute>} />

            {/* Protected — student app shell (Sidebar + Outlet). Locked to the
                student role so an academy_owner / super_admin who lands here is
                bounced back to their own dashboard by ProtectedRoute. */}
            <Route
              element={
                <ProtectedRoute requiredRole="student">
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/subject/:id" element={<SubjectView />} />
              <Route path="/chapter/:id" element={<ChapterView />} />
              <Route path="/topic/:id" element={<TopicView />} />
            </Route>

            {/* Protected — academy owner shell (status guard handled by ProtectedRoute) */}
            <Route
              element={
                <ProtectedRoute requiredRole="academy_owner">
                  <AcademyLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/academy" element={<AcademyDashboard />} />
              <Route path="/academy/dashboard" element={<AcademyDashboard />} />
              <Route path="/academy/classes" element={<ClassesPage />} />
              <Route path="/academy/enroll" element={<EnrollStudentsPage />} />
              <Route path="/academy/my-students" element={<MyStudentsPage />} />
              <Route path="/academy/pending-students" element={<AcademyPendingStudentsPage />} />
              <Route path="/academy/secret-keys" element={<SecretKeysPage />} />
              <Route path="/academy/settings" element={<SettingsPage />} />
            </Route>

            {/* Protected — admin shell (super_admin only) */}
            <Route
              element={
                <ProtectedRoute requiredRole="super_admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/academies" element={<AcademiesPage />} />
              <Route path="/admin/content/subjects" element={<SubjectManager />} />
              <Route path="/admin/content/chapters" element={<ChapterManager />} />
              <Route path="/admin/content/topics" element={<TopicEditor />} />
              <Route path="/admin/users" element={<UserManager />} />
              <Route path="/admin/subscriptions" element={<SubscriptionManager />} />
              <Route path="/admin/analytics" element={<AnalyticsPanel />} />
              <Route path="/admin/engine" element={<AnimationStudioPage />} />
              <Route path="/admin/animations" element={<ManageAnimationsPage />} />
              <Route path="/admin/simulations" element={<ManageSimulationsPage />} />
              <Route path="/admin/simulations/new" element={<GenerateSimulationPage />} />
              <Route path="/admin/grade-requests" element={<GradeRequests />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <RouteTracker />
          <Toaster />
        </AuthProvider>
      </BrowserRouter>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
