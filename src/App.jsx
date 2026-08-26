import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { CompetitionLandingPage } from './pages/public/CompetitionLandingPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/public/TermsOfServicePage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Organizer Pages
import { OrganizerLoginPage } from './pages/organizer/OrganizerLoginPage';
import { OrganizerRegisterPage } from './pages/organizer/OrganizerRegisterPage';
import { OrganizerDashboardPage } from './pages/organizer/OrganizerDashboardPage';
import { CreateCompetitionPage } from './pages/organizer/CreateCompetitionPage';
import { CompetitionDetailPage } from './pages/organizer/CompetitionDetailPage';

// Participant Pages
import { ParticipantLoginPage } from './pages/participant/ParticipantLoginPage';
import { ParticipantRegisterPage } from './pages/participant/ParticipantRegisterPage';
import { ParticipantWorkspacePage } from './pages/participant/ParticipantWorkspacePage';
import { SubmitProjectPage } from './pages/participant/SubmitProjectPage';
import { MySubmissionPage } from './pages/participant/MySubmissionPage';

// Super Admin Pages & Guard
import { AdminProtectedRoute } from './components/admin/AdminProtectedRoute';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrganizersPage } from './pages/admin/AdminOrganizersPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminParticipantsPage } from './pages/admin/AdminParticipantsPage';
import { AdminSubmissionsPage } from './pages/admin/AdminSubmissionsPage';
import { AdminJudgesPage } from './pages/admin/AdminJudgesPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#FFFFFF',
              color: '#0F172A',
              border: '1px solid #E2E8F0',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              fontSize: '14px'
            }
          }}
        />
        <Routes>
          {/* Public Platform Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />

          {/* Organizer Routes */}
          <Route path="/organizer/login" element={<OrganizerLoginPage />} />
          <Route path="/organizer/register" element={<OrganizerRegisterPage />} />
          <Route path="/organizer/auth" element={<OrganizerLoginPage />} />
          <Route path="/organizer/dashboard" element={<OrganizerDashboardPage />} />
          <Route path="/organizer/competitions/new" element={<CreateCompetitionPage />} />
          <Route path="/organizer/competitions/:id" element={<CompetitionDetailPage />} />
          <Route path="/organizer/competitions/:id/edit" element={<CreateCompetitionPage />} />

          {/* Standalone Participant Auth Routes */}
          <Route path="/participant/login" element={<ParticipantLoginPage />} />
          <Route path="/participant/register" element={<ParticipantRegisterPage />} />

          {/* Competition Join & Participant Routes */}
          <Route path="/join/:slug" element={<CompetitionLandingPage />} />
          <Route path="/join/:slug/login" element={<ParticipantLoginPage />} />
          <Route path="/join/:slug/register" element={<ParticipantRegisterPage />} />
          <Route path="/join/:slug/auth" element={<ParticipantLoginPage />} />
          <Route path="/join/:slug/workspace" element={<ParticipantWorkspacePage />} />
          <Route path="/join/:slug/submit" element={<SubmitProjectPage />} />
          <Route path="/join/:slug/my-submission" element={<MySubmissionPage />} />

          {/* Super Admin Portal Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboardPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminDashboardPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/organizers"
            element={
              <AdminProtectedRoute>
                <AdminOrganizersPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/events"
            element={
              <AdminProtectedRoute>
                <AdminEventsPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/participants"
            element={
              <AdminProtectedRoute>
                <AdminParticipantsPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/submissions"
            element={
              <AdminProtectedRoute>
                <AdminSubmissionsPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/judges"
            element={
              <AdminProtectedRoute>
                <AdminJudgesPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminProtectedRoute>
                <AdminAnalyticsPage />
              </AdminProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <AdminProtectedRoute>
                <AdminSettingsPage />
              </AdminProtectedRoute>
            }
          />

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
