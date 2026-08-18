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
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar competitionTitle={competition.title} slug={slug} />

      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accentEmerald/10 border border-accentEmerald/30 text-accentEmerald text-xs font-semibold mb-3">
              <Trophy className="w-3.5 h-3.5" />
              <span>{competition.title}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-textMain tracking-tight">
              {isSignUp ? 'Participant Registration' : 'Participant Login'}
            </h1>
            <p className="text-textSecondary text-sm mt-2">
              Access your workspace for <strong className="text-textMain">{competition.title}</strong>.
            </p>
          </div>

          <Card className="shadow-2xl border-borderDark/80">
            {/* Status Banners */}
            {isRegNotOpen && (
              <div className="mb-6 p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-center space-x-2.5 text-xs text-amber-300">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Registration opens on {formatDateTime(competition.registration_start_at)}. Log in if already registered.</span>
              </div>
            )}

            {isRegClosed && (
              <div className="mb-6 p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 flex items-center space-x-2.5 text-xs text-blue-300">
                <LockIcon className="w-4 h-4 text-blue-400 shrink-0" />
                <span>New registrations are closed for this event. Log in to access your workspace.</span>
              </div>
            )}

            {/* Toggle Tabs */}
            <div className="grid grid-cols-2 p-1 bg-bgDark rounded-xl border border-borderDark mb-6">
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
                    ? 'bg-cardDark text-accentEmerald shadow-md'
                    : 'text-textSecondary hover:text-textMain'
                } ${!canRegisterNew ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setIsSignUp(false)}
                className={`py-2 text-sm font-semibold rounded-lg transition-all ${
                  !isSignUp
                    ? 'bg-cardDark text-accentEmerald shadow-md'
                    : 'text-textSecondary hover:text-textMain'
                }`}
              >
                Login
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && canRegisterNew && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-textSecondary absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Shyamganesh"
                        className="w-full pl-10 pr-4 py-2.5 bg-bgDark border border-borderDark rounded-xl text-textMain placeholder-textSecondary/50 text-sm focus:outline-none focus:border-accentEmerald transition-colors"
                        required={isSignUp}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">
                      Team Name (Optional)
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-textSecondary absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        name="teamName"
                        value={formData.teamName}
                        onChange={handleChange}
                        placeholder="team alpha"
                        className="w-full pl-10 pr-4 py-2.5 bg-bgDark border border-borderDark rounded-xl text-textMain placeholder-textSecondary/50 text-sm focus:outline-none focus:border-accentEmerald transition-colors"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">
                  Participant Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-textSecondary absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@institution.edu"
                    className="w-full pl-10 pr-4 py-2.5 bg-bgDark border border-borderDark rounded-xl text-textMain placeholder-textSecondary/50 text-sm focus:outline-none focus:border-accentEmerald transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-textSecondary absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-bgDark border border-borderDark rounded-xl text-textMain placeholder-textSecondary/50 text-sm focus:outline-none focus:border-accentEmerald transition-colors"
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
