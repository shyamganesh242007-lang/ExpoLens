import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionBySlug } from '../../services/competitionService';
import { authenticateParticipantForCompetition } from '../../services/authService';
import { supabase } from '../../services/supabase';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { getEffectiveCompetitionStatus, getRegistrationScheduleStatus, formatDateTime } from '../../utils/formatters';
import { Trophy, Mail, Lock, User, Users, ArrowRight, Lock as LockIcon, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const ParticipantRegisterPage = () => {
  const { slug: routeSlug } = useParams();
  const [searchParams] = useSearchParams();
  const slug = routeSlug || searchParams.get('slug');
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [competition, setCompetition] = useState(null);
  const [loadingComp, setLoadingComp] = useState(Boolean(slug));
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    teamName: '',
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
          navigate('/participant/register');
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
  const canRegisterNew = !isRegNotOpen && !isRegClosed;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (competition && !canRegisterNew) {
      toast.error(regSchedule.message || 'Registration is not available for this competition. Please log in.');
      return;
    }

    setLoading(true);
    try {
      if (competition) {
        const { user } = await authenticateParticipantForCompetition({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          teamName: formData.teamName,
          competitionId: competition.id,
          isSignUp: true
        });

        loginUser(user);
        toast.success(`Joined ${competition.title} successfully!`);
        navigate(`/join/${competition.slug}/workspace`);
      } else {
        // Standalone Participant Registration
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              role: 'participant',
              full_name: formData.fullName
            }
          }
        });

        if (signUpError) throw signUpError;

        let activeUser = signUpData?.user;
        if (!signUpData?.session) {
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password
          });
          if (signInError) throw signInError;
          activeUser = signInData.user;
        }

        const userSession = {
          id: activeUser.id,
          email: activeUser.email,
          role: 'participant',
          full_name: formData.fullName
        };
        loginUser(userSession);
        toast.success('Participant account created successfully!');
        navigate('/');
      }
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingComp) {
    return <LoadingSpinner fullScreen label="Loading Event Registration..." />;
  }

  const loginLink = competition ? `/join/${competition.slug}/login` : '/participant/login';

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
              Create Participant Account
            </h1>
            <p className="text-slate-600 text-sm mt-2">
              {competition ? (
                <>Register to submit your project for <strong className="text-slate-900">{competition.title}</strong>.</>
              ) : (
                'Sign up to participate in hackathons, expos, and competitions.'
              )}
            </p>
          </div>

          <Card className="shadow-xl border-slate-200/80 p-6 sm:p-8 bg-white">
            {/* Status Banners */}
            {competition && isRegNotOpen && (
              <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center space-x-2.5 text-xs text-amber-800">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Registration opens on {formatDateTime(competition.registration_start_at)}. Please log in if already registered.</span>
              </div>
            )}

            {competition && isRegClosed && (
              <div className="mb-6 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center space-x-2.5 text-xs text-blue-800">
                <LockIcon className="w-4 h-4 text-blue-600 shrink-0" />
                <span>New registrations are closed for this event. <Link to={loginLink} className="underline font-bold">Log in here</Link>.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {(!competition || canRegisterNew) && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Shyamganesh"
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Team Name (Optional)
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        name="teamName"
                        value={formData.teamName}
                        onChange={handleChange}
                        placeholder="team alpha"
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Participant Email *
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
                  Password *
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
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                disabled={competition && !canRegisterNew}
                className="w-full mt-2"
                icon={ArrowRight}
              >
                Create Participant Account
              </Button>

              <div className="pt-4 text-center border-t border-slate-100 mt-6">
                <p className="text-sm text-slate-600">
                  Already have an account?{' '}
                  <Link
                    to={loginLink}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                  >
                    Login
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
