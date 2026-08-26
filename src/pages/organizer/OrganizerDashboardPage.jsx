import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionsByOrganizer } from '../../services/competitionService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { AppStatsCard } from '../../components/common/AppStatsCard';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, getEffectiveCompetitionStatus } from '../../utils/formatters';
import { Trophy, Users, FileText, PlusCircle, Copy, ExternalLink, Calendar, Check, ArrowRight, Clock, CheckCircle2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export const OrganizerDashboardPage = () => {
  const { user, isOrganizer } = useAuth();
  const navigate = useNavigate();
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState(null);

  useEffect(() => {
    if (!user || !isOrganizer) {
      navigate('/organizer/login');
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        const data = await getCompetitionsByOrganizer(user.id);
        setCompetitions(data);
      } catch (err) {
        toast.error(err.message || 'Failed to load competitions');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, isOrganizer, navigate]);

  const handleCopyLink = (slug) => {
    const origin = window.location.origin;
    const link = `${origin}/join/${slug}`;
    navigator.clipboard.writeText(link);
    setCopiedSlug(slug);
    toast.success('Unique event join link copied!');
    setTimeout(() => setCopiedSlug(null), 2500);
  };

  const totalParticipants = competitions.reduce((acc, c) => acc + (c.participantCount || 0), 0);
  const totalSubmissions = competitions.reduce((acc, c) => acc + (c.submissionCount || 0), 0);

  const activeCount = competitions.filter(c => getEffectiveCompetitionStatus(c) === 'active').length;
  const upcomingCount = competitions.filter(c => getEffectiveCompetitionStatus(c) === 'upcoming').length;
  const completedCount = competitions.filter(c => getEffectiveCompetitionStatus(c) === 'completed').length;

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Organizer Dashboard..." />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Welcome & Action Banner */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-1 relative z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Organizer Management Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, {user?.full_name || 'Organizer'}
            </h1>
            <p className="text-slate-500 text-sm">
              {user?.organization_name ? `${user.organization_name} • ` : ''}Manage events, review submissions, and orchestrate AI evaluations.
            </p>
          </div>

          <Link to="/organizer/competitions/new" className="relative z-10">
            <Button variant="primary" size="lg" icon={PlusCircle}>
              Create Competition
            </Button>
          </Link>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
          <AppStatsCard
            icon={Trophy}
            title="Active Today"
            value={activeCount}
            subtitle="Competitions running live"
            iconColor="text-blue-600"
            iconBg="bg-blue-50 border-blue-100"
          />
          <AppStatsCard
            icon={Clock}
            title="Upcoming Events"
            value={upcomingCount}
            subtitle="Scheduled for registration"
            iconColor="text-indigo-600"
            iconBg="bg-indigo-50 border-indigo-100"
          />
          <AppStatsCard
            icon={CheckCircle2}
            title="Completed"
            value={completedCount}
            subtitle="Rankings finalized"
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50 border-emerald-100"
          />
          <AppStatsCard
            icon={FileText}
            title="Total Submissions"
            value={totalSubmissions}
            subtitle={`${totalParticipants} total participants`}
            iconColor="text-cyan-600"
            iconBg="bg-cyan-50 border-cyan-100"
          />
        </div>

        {/* Competitions Section Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Your Competitions</h2>
            <p className="text-xs text-slate-500 mt-0.5">Overview of all active, upcoming, and past events</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-white border border-slate-200/80 rounded-full text-slate-600 shadow-sm">
            {competitions.length} Total {competitions.length === 1 ? 'Event' : 'Events'}
          </span>
        </div>

        {competitions.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No competitions created yet"
            description="Create your first competition event to generate a unique participant join link and start receiving project submissions."
            actionLabel="Create Your First Event"
            actionIcon={PlusCircle}
            actionLink="/organizer/competitions/new"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {competitions.map((comp) => {
              const status = getEffectiveCompetitionStatus(comp);

              return (
                <div
                  key={comp.id}
                  className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl hover:border-blue-300 hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h3 className="text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">
                        <Link to={`/organizer/competitions/${comp.id}`}>{comp.title}</Link>
                      </h3>
                      <Badge variant={status}>{status}</Badge>
                    </div>

                    <p className="text-slate-600 text-sm line-clamp-2 mb-4 leading-relaxed">
                      {comp.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 mb-6 bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                      <div className="flex items-center space-x-1.5 font-medium text-slate-700">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span>{formatDate(comp.event_date)}</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span><strong>{comp.participantCount || 0}</strong> Registered</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center space-x-1">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span><strong>{comp.submissionCount || 0}</strong> Submissions</span>
                      </div>
                    </div>
                  </div>

                  {/* Join Link & Actions */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(comp.slug)}
                      className="flex-1 flex items-center justify-center space-x-2 px-3.5 py-2.5 bg-white hover:bg-blue-50/70 border border-blue-500/30 rounded-xl text-xs font-semibold text-blue-600 transition-all shadow-sm active:scale-[0.99]"
                    >
                      {copiedSlug === comp.slug ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-600 font-bold">Link Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-blue-600" />
                          <span>Copy Join Link</span>
                        </>
                      )}
                    </button>

                    <Link to={`/organizer/competitions/${comp.id}`}>
                      <Button variant="primary" size="sm" icon={ArrowRight}>
                        Manage Event
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
