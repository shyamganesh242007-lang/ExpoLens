import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionBySlug } from '../../services/competitionService';
import { authenticateParticipantForCompetition, loginOrganizer } from '../../services/authService';
import { supabase } from '../../services/supabase';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { getEffectiveCompetitionStatus, getRegistrationScheduleStatus, formatDateTime } from '../../utils/formatters';
import { Trophy, Mail, Lock, ArrowRight, Lock as LockIcon, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const ParticipantLoginPage = () => {
  const { slug: routeSlug } = useParams();
  const [searchParams] = useSearchParams();
  const slug = routeSlug || searchParams.get('slug');
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [competition, setCompetition] = useState(null);
  const [loadingComp, setLoadingComp] = useState(Boolean(slug));
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  useEffect(() => {
    if (!slug) return;

    const loadComp = async () => {
      try {
        setLoadingComp(true);
        const comp = await getCompetitionBySlug(slug);
        if (!comp) {
          toast.error('Competition event not found');
          navigate('/participant/login');
          return;
        }
        setCompetition(comp);
      } catch (err) {
        toast.error(err.message || 'Failed to load competition');
      } finally {
        setLoadingComp(false);
      }
    };

    loadComp();
  }, [slug, navigate]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isCompleted = competition && getEffectiveCompetitionStatus(competition) === 'completed';
  const regSchedule = competition ? getRegistrationScheduleStatus(competition) : { status: 'OPEN' };
  const isRegNotOpen = regSchedule.status === 'NOT_OPEN';
  const isRegClosed = isCompleted || regSchedule.status === 'CLOSED';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      if (competition) {
        const { user } = await authenticateParticipantForCompetition({
          email: formData.email,
          password: formData.password,
          competitionId: competition.id,
          isSignUp: false
        });

        loginUser(user);
        toast.success(`Welcome back to ${competition.title}!`);
        navigate(`/join/${competition.slug}/workspace`);
      } else {
        // Standalone login
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password
        });
        if (error) throw error;

        // Check for latest participant record
        const { data: participations } = await supabase
          .from('participants')
          .select('*, competitions(slug)')
          .eq('user_id', data.user.id)
          .order('created_at', { ascending: false });

        if (participations && participations.length > 0 && participations[0].competitions?.slug) {
          const activeMem = participations[0];
          const userSession = {
            id: data.user.id,
            email: data.user.email,
            role: 'participant',
            full_name: activeMem.full_name,
            team_name: activeMem.team_name,
            membership_id: activeMem.id,
            competition_id: activeMem.competition_id
          };
          loginUser(userSession);
          toast.success('Welcome back, Participant!');
          navigate(`/join/${activeMem.competitions.slug}/workspace`);
        } else {
          loginUser({
            id: data.user.id,
            email: data.user.email,
            role: 'participant',
            full_name: data.user.user_metadata?.full_name || data.user.email.split('@')[0]
          });
          toast.success('Logged in successfully!');
          navigate('/');
        }
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingComp) {
    return <LoadingSpinner fullScreen label="Loading Event Access..." />;
  }

  const registerLink = competition ? `/join/${competition.slug}/register` : '/participant/register';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-72 h-72 bg-blue-400/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-1/4 right-10 w-80 h-80 bg-cyan-400/5 rounded-full blur-2xl pointer-events-none" />

      <Navbar competitionTitle={competition?.title} slug={competition?.slug} />

      <main className="flex-1 flex items-center justify-center p-4 py-12 relative z-10">
        <div className="w-full max-w-md animate-fadeIn">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-3 shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-blue-600" />
              <span>{competition ? competition.title : 'Participant Portal'}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Participant Login
            </h1>
            <p className="text-slate-600 text-sm mt-2">
              {competition ? (
                <>Access your workspace for <strong className="text-slate-900">{competition.title}</strong>.</>
              ) : (
                'Sign in to access your hackathon and competition workspaces.'
              )}
            </p>
          </div>

          <Card className="shadow-xl border-slate-200/80 p-6 sm:p-8 bg-white">
            {/* Status Banners */}
            {competition && isRegNotOpen && (
              <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center space-x-2.5 text-xs text-amber-800">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Registration opens on {formatDateTime(competition.registration_start_at)}. Log in if already registered.</span>
              </div>
            )}

            {competition && isRegClosed && (
              <div className="mb-6 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center space-x-2.5 text-xs text-blue-800">
                <LockIcon className="w-4 h-4 text-blue-600 shrink-0" />
                <span>New registrations are closed for this event. Log in to access your workspace.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Participant Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@institution.edu"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                    required
                  />
                </div>
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => toast('Password reset link will be sent to your email.', { icon: 'ℹ️' })}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full mt-2"
                icon={ArrowRight}
              >
                Login to Workspace
              </Button>

              <div className="pt-4 text-center border-t border-slate-100 mt-6">
                <p className="text-sm text-slate-600">
                  New participant?{' '}
                  <Link
                    to={registerLink}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                  >
                    Register
                  </Link>
                </p>
              </div>
            </form>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};
