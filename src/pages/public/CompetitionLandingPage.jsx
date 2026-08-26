import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getCompetitionBySlug } from '../../services/competitionService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, getEffectiveCompetitionStatus, getRegistrationScheduleStatus } from '../../utils/formatters';
import { Trophy, Calendar, Building, ShieldCheck, ArrowRight, AlertTriangle, FileText, CheckCircle2, Lock, Clock } from 'lucide-react';

export const CompetitionLandingPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [competition, setCompetition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadComp = async () => {
      try {
        setLoading(true);
        const comp = await getCompetitionBySlug(slug);
        if (!comp) {
          setError('Competition not found');
        } else {
          setCompetition(comp);
        }
      } catch (err) {
        setError(err.message || 'Failed to load competition');
      } finally {
        setLoading(false);
      }
    };

    loadComp();
  }, [slug]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Competition Details..." />;
  }

  if (error || !competition) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center py-12 px-6 bg-white border border-slate-200/80 rounded-3xl shadow-sm">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h2 className="text-2xl font-extrabold text-slate-900">Competition Not Found</h2>
            <p className="text-slate-500 text-sm mt-2 mb-6">
              The competition link <code className="text-blue-600 font-mono">/join/{slug}</code> does not exist or has ended.
            </p>
            <Link to="/">
              <Button variant="secondary">Return Home</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const status = getEffectiveCompetitionStatus(competition);
  const isCompleted = status === 'completed';
  const regSchedule = getRegistrationScheduleStatus(competition);
  const isRegNotOpen = regSchedule.status === 'NOT_OPEN';
  const isRegClosed = isCompleted || regSchedule.status === 'CLOSED';
  const canRegisterNew = !isRegNotOpen && !isRegClosed;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <Navbar competitionTitle={competition.title} slug={competition.slug} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Banner Card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={status}>{status}</Badge>
              <div className="flex items-center space-x-1.5 text-xs text-blue-700 font-medium">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(competition.event_date)}</span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {competition.title}
            </h1>

            <div className="flex items-center space-x-2 text-sm text-slate-500 pt-3 border-t border-slate-100">
              <Building className="w-4 h-4 text-blue-600" />
              <span>Organized by:</span>
              <strong className="text-slate-900 font-semibold">
                {competition.organizers?.organization_name || competition.organizers?.full_name || 'Event Organizer'}
              </strong>
            </div>
          </div>
        </div>

        {/* Schedule Banners */}
        {isRegNotOpen && (
          <div className="mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center space-x-3 text-amber-900 text-sm shadow-sm">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong className="block font-bold">Registration is not open yet.</strong>
              <span className="text-xs text-slate-600">
                Registration opens on {formatDateTime(competition.registration_start_at)}.
              </span>
            </div>
          </div>
        )}

        {isRegClosed && (
          <div className="mb-8 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center space-x-3 text-blue-900 text-sm shadow-sm">
            <Lock className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <strong className="block font-bold">Registration is closed.</strong>
              <span className="text-xs text-slate-600">
                New participant registrations are closed for this event. Existing registered participants can log in to access their workspace.
              </span>
            </div>
          </div>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-blue-600" />
                <span>About this Competition</span>
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                {competition.description}
              </p>
            </div>

            {competition.rules && (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>Rules & Submission Guidelines</span>
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                  {competition.rules}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar Action */}
          <div className="space-y-6">
            <div className="bg-white border border-blue-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-2">
                {canRegisterNew ? 'Ready to Participate?' : isRegNotOpen ? 'Registration Opening Soon' : 'Registration Closed'}
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-6">
                {canRegisterNew
                  ? 'Register or log in to submit your project details and access your participant workspace for this event.'
                  : isRegNotOpen
                  ? `Registration starts on ${formatDateTime(competition.registration_start_at)}.`
                  : 'New registration is closed. Existing registered participants can log in to access their workspace.'}
              </p>

              {canRegisterNew ? (
                <Link to={`/join/${slug}/register`} className="block">
                  <Button variant="primary" size="lg" className="w-full" icon={ArrowRight}>
                    Join Competition
                  </Button>
                </Link>
              ) : (
                <Link to={`/join/${slug}/login`} className="block">
                  <Button variant="secondary" size="lg" className="w-full" icon={Lock}>
                    Log In to Workspace
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
