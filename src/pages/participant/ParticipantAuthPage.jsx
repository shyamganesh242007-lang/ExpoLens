import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionBySlug } from '../../services/competitionService';
import { authenticateParticipantForCompetition } from '../../services/authService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { getEffectiveCompetitionStatus, getRegistrationScheduleStatus, formatDateTime } from '../../utils/formatters';
import { Trophy, Mail, Lock, User, Users, ArrowRight, AlertTriangle, Lock as LockIcon, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const ParticipantAuthPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [competition, setCompetition] = useState(null);
  const [loadingComp, setLoadingComp] = useState(true);
  const [isSignUp, setIsSignUp] = useState(true);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    teamName: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    const loadComp = async () => {
      try {
        setLoadingComp(true);
        const comp = await getCompetitionBySlug(slug);
        if (!comp) {
          toast.error('Competition event not found');
          navigate('/');
          return;
        }
        setCompetition(comp);

        const regStatus = getRegistrationScheduleStatus(comp);
        const isCompleted = getEffectiveCompetitionStatus(comp) === 'completed';

        // If registration is closed or not open, default to Login view
        if (isCompleted || regStatus.status === 'CLOSED' || regStatus.status === 'NOT_OPEN') {
          setIsSignUp(false);
        }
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
  const regSchedule = getRegistrationScheduleStatus(competition);
  const isRegNotOpen = regSchedule.status === 'NOT_OPEN';
  const isRegClosed = isCompleted || regSchedule.status === 'CLOSED';
  const canRegisterNew = !isRegNotOpen && !isRegClosed;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!competition) return;

    if (isSignUp && !canRegisterNew) {
      toast.error(regSchedule.message || 'Registration is not available for this competition. Please log in.');
      return;
    }

    if (!formData.email || !formData.password) {
      toast.error('Please fill in email and password.');
      return;
    }

    setLoading(true);
    try {
      const { user } = await authenticateParticipantForCompetition({
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        teamName: formData.teamName,
        competitionId: competition.id,
        isSignUp
      });

      loginUser(user);
      toast.success(`Joined ${competition.title} successfully!`);
      navigate(`/join/${slug}/workspace`);
    } catch (err) {
      toast.error(err.message || 'Authentication failed for this event.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingComp) {
    return <LoadingSpinner fullScreen label="Loading Event Workspace Access..." />;
  }

  if (!competition) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-72 h-72 bg-blue-400/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-1/4 right-10 w-80 h-80 bg-cyan-400/5 rounded-full blur-2xl pointer-events-none" />

      <Navbar competitionTitle={competition.title} slug={slug} />

      <main className="flex-1 flex items-center justify-center p-4 py-12 relative z-10">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-3 shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-blue-600" />
              <span>{competition.title}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isSignUp ? 'Participant Registration' : 'Participant Login'}
            </h1>
            <p className="text-slate-600 text-sm mt-2">
              Access your workspace for <strong className="text-slate-900">{competition.title}</strong>.
            </p>
          </div>

          <Card className="shadow-xl border-slate-200/80 p-6 sm:p-8 bg-white">
            {/* Status Banners */}
            {isRegNotOpen && (
              <div className="mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center space-x-2.5 text-xs text-amber-800">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Registration opens on {formatDateTime(competition.registration_start_at)}. Log in if already registered.</span>
              </div>
            )}

            {isRegClosed && (
              <div className="mb-6 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center space-x-2.5 text-xs text-blue-800">
                <LockIcon className="w-4 h-4 text-blue-600 shrink-0" />
                <span>New registrations are closed for this event. Log in to access your workspace.</span>
              </div>
            )}

            {/* Toggle Tabs */}
            <div className="grid grid-cols-2 p-1.5 bg-slate-100/80 rounded-xl border border-slate-200/80 mb-6">
              <button
                type="button"
                onClick={() => {
                  if (!canRegisterNew) {
                    toast.error(regSchedule.message || 'Registration is not available.');
                    return;
                  }
                  setIsSignUp(true);
                }}
                disabled={!canRegisterNew}
                className={`py-2 text-sm font-semibold rounded-lg transition-all ${
                  isSignUp
                    ? 'bg-white text-blue-600 font-bold shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                } ${!canRegisterNew ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setIsSignUp(false)}
                className={`py-2 text-sm font-semibold rounded-lg transition-all ${
                  !isSignUp
                    ? 'bg-white text-blue-600 font-bold shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Login
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && canRegisterNew && (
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
                        required={isSignUp}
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
                className="w-full mt-2"
                icon={ArrowRight}
              >
                {isSignUp ? 'Register & Enter Workspace' : 'Login to Workspace'}
              </Button>
            </form>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};
