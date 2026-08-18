import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionsByOrganizer } from '../../services/competitionService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, getEffectiveCompetitionStatus } from '../../utils/formatters';
import { Trophy, Users, FileText, PlusCircle, Copy, ExternalLink, Calendar, Check, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const OrganizerDashboardPage = () => {
  const { user, isOrganizer } = useAuth();
  const navigate = useNavigate();
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedSlug, setCopiedSlug] = useState(null);

  useEffect(() => {
    if (!user || !isOrganizer) {
      navigate('/organizer/auth');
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
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome & Action Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-accentEmerald uppercase tracking-wider">
              Organizer Workspace
            </span>
            <h1 className="text-3xl font-extrabold text-textMain tracking-tight mt-1">
              Welcome back, {user?.full_name || 'Organizer'}
            </h1>
            <p className="text-textSecondary text-sm mt-1">
              {user?.organization_name ? `${user.organization_name} • ` : ''}Manage events, participants, and project evaluations.
            </p>
          </div>

          <Link to="/organizer/competitions/new">
            <Button variant="primary" size="lg" icon={PlusCircle}>
              Create Competition
            </Button>
          </Link>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <Card className="flex items-center space-x-3.5 border-borderDark/80 p-4">
            <div className="w-10 h-10 rounded-xl bg-primaryEmerald/15 flex items-center justify-center text-primaryEmerald shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Active Today</p>
              <p className="text-xl font-extrabold text-textMain">{activeCount}</p>
            </div>
          </Card>

          <Card className="flex items-center space-x-3.5 border-borderDark/80 p-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Upcoming Events</p>
              <p className="text-xl font-extrabold text-textMain">{upcomingCount}</p>
            </div>
          </Card>

          <Card className="flex items-center space-x-3.5 border-borderDark/80 p-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Completed</p>
              <p className="text-xl font-extrabold text-textMain">{completedCount}</p>
            </div>
          </Card>

          <Card className="flex items-center space-x-3.5 border-borderDark/80 p-4">
            <div className="w-10 h-10 rounded-xl bg-accentEmerald/15 flex items-center justify-center text-accentEmerald shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Total Submissions</p>
              <p className="text-xl font-extrabold text-textMain">{totalSubmissions}</p>
            </div>
          </Card>
        </div>

        {/* Competitions List */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-textMain tracking-tight">Your Competitions</h2>
          <span className="text-xs text-textSecondary">{competitions.length} Total Events</span>
        </div>

        {competitions.length === 0 ? (
          <Card className="text-center py-16 border-dashed border-borderDark">
            <div className="w-16 h-16 rounded-2xl bg-cardDark border border-borderDark flex items-center justify-center mx-auto mb-4 text-textSecondary">
              <Trophy className="w-8 h-8 text-primaryEmerald/60" />
            </div>
            <h3 className="text-lg font-bold text-textMain">No competitions created yet</h3>
            <p className="text-textSecondary text-sm max-w-md mx-auto mt-1 mb-6">
              Create your first competition event to generate a unique participant join link and start receiving project submissions.
            </p>
            <Link to="/organizer/competitions/new">
              <Button variant="primary" icon={PlusCircle}>
                Create Your First Event
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {competitions.map((comp) => {
              const status = getEffectiveCompetitionStatus(comp);

              return (
                <Card key={comp.id} hoverEffect className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <h3 className="text-lg font-bold text-textMain hover:text-primaryEmerald transition-colors">
                        <Link to={`/organizer/competitions/${comp.id}`}>{comp.title}</Link>
                      </h3>
                      <Badge variant={status}>{status}</Badge>
                    </div>

                    <p className="text-textSecondary text-sm line-clamp-2 mb-4">
                      {comp.description}
                    </p>

                    <div className="flex items-center space-x-4 text-xs text-textSecondary mb-6">
                      <div className="flex items-center space-x-1.5">
                        <Calendar className="w-4 h-4 text-accentEmerald" />
                        <span>{formatDate(comp.event_date)}</span>
                      </div>
                      <div>•</div>
                      <div>{comp.participantCount || 0} Registered</div>
                      <div>•</div>
                      <div>{comp.submissionCount || 0} Submissions</div>
                    </div>
                  </div>

                  {/* Join Link & Actions */}
                  <div className="pt-4 border-t border-borderDark/60 flex items-center justify-between gap-3">
                    <button
                      onClick={() => handleCopyLink(comp.slug)}
                      className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-bgDark hover:bg-borderDark/60 border border-borderDark rounded-xl text-xs font-semibold text-textSecondary hover:text-textMain transition-colors"
                    >
                      {copiedSlug === comp.slug ? (
                        <>
                          <Check className="w-4 h-4 text-primaryEmerald" />
                          <span className="text-primaryEmerald">Link Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-accentEmerald" />
                          <span>Copy Join Link</span>
                        </>
                      )}
                    </button>

                    <Link to={`/organizer/competitions/${comp.id}`}>
                      <Button variant="secondary" size="sm" icon={ArrowRight}>
                        Manage Event
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
