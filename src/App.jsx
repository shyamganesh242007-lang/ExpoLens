import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { CompetitionLandingPage } from './pages/public/CompetitionLandingPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Organizer Pages
import { OrganizerAuthPage } from './pages/organizer/OrganizerAuthPage';
import { OrganizerDashboardPage } from './pages/organizer/OrganizerDashboardPage';
import { CreateCompetitionPage } from './pages/organizer/CreateCompetitionPage';
import { CompetitionDetailPage } from './pages/organizer/CompetitionDetailPage';

// Participant Pages
import { ParticipantAuthPage } from './pages/participant/ParticipantAuthPage';
import { ParticipantWorkspacePage } from './pages/participant/ParticipantWorkspacePage';
import { SubmitProjectPage } from './pages/participant/SubmitProjectPage';
import { MySubmissionPage } from './pages/participant/MySubmissionPage';

export function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#18231F',
              color: '#F0FDF4',
              border: '1px solid #26352F',
              fontSize: '14px'
            }
          }}
        />
        <Routes>
          {/* Public Platform Routes */}
          <Route path="/" element={<LandingPage />} />

          {/* Organizer Routes */}
          <Route path="/organizer/auth" element={<OrganizerAuthPage />} />
          <Route path="/organizer/dashboard" element={<OrganizerDashboardPage />} />
          <Route path="/organizer/competitions/new" element={<CreateCompetitionPage />} />
          <Route path="/organizer/competitions/:id" element={<CompetitionDetailPage />} />
          <Route path="/organizer/competitions/:id/edit" element={<CreateCompetitionPage />} />

          {/* Competition Join & Participant Routes */}
          <Route path="/join/:slug" element={<CompetitionLandingPage />} />
          <Route path="/join/:slug/auth" element={<ParticipantAuthPage />} />
          <Route path="/join/:slug/workspace" element={<ParticipantWorkspacePage />} />
          <Route path="/join/:slug/submit" element={<SubmitProjectPage />} />
          <Route path="/join/:slug/my-submission" element={<MySubmissionPage />} />

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
