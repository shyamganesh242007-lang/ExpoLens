import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionBySlug, getParticipantById } from '../../services/competitionService';
import { getParticipantSubmission } from '../../services/submissionService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, getEffectiveCompetitionStatus, getSubmissionDeadlineStatus } from '../../utils/formatters';
import { Trophy, CheckCircle, FileText, PlusCircle, Edit3, Eye, Calendar, ExternalLink, Github, Code, Lock, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const ParticipantWorkspacePage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isParticipant } = useAuth();

  const [competition, setCompetition] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [participantInfo, setParticipantInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if participant is logged in for THIS competition context
    if (!user || !isParticipant || user.competition_id === undefined) {
      navigate(`/join/${slug}/auth`);
      return;
    }

    const loadWorkspace = async () => {
      try {
        setLoading(true);
        const comp = await getCompetitionBySlug(slug);
        if (!comp) {
          toast.error('Competition not found');
          navigate('/');
          return;
        }

        // Enforce that user membership matches competition ID!
        if (comp.id !== user.competition_id) {
          toast.error('Please log in/register for this competition first');
          navigate(`/join/${slug}/auth`);
          return;
        }

        setCompetition(comp);

        // Fetch participant info and submission for this participant membership
        if (user.membership_id) {
          try {
            const pInfo = await getParticipantById(user.membership_id);
            setParticipantInfo(pInfo);
          } catch (_) {}

          const sub = await getParticipantSubmission(user.membership_id);
          setSubmission(sub);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load workspace');
      } finally {
        setLoading(false);
      }
    };

    loadWorkspace();
  }, [slug, user, isParticipant, navigate]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Participant Workspace..." />;
  }

  if (!competition) return null;

  const status = getEffectiveCompetitionStatus(competition);
  const isCompleted = status === 'completed';
  const deadlineStatus = getSubmissionDeadlineStatus(competition);
  const isSubmissionClosed = isCompleted || !deadlineStatus.isAllowed;
  const displayName = participantInfo?.full_name || user.full_name;
  const displayTeam = participantInfo?.team_name || user.team_name;

  return (
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar competitionTitle={competition.title} slug={slug} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold text-accentEmerald uppercase tracking-wider">
              Participant Workspace
            </span>
            <h1 className="text-3xl font-extrabold text-textMain tracking-tight mt-1">
              {competition.title}
            </h1>
            <p className="text-textSecondary text-sm mt-1">
              Welcome, <span className="text-textMain font-semibold">{displayName}</span>
              {displayTeam ? ` (${displayTeam})` : ''}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Badge variant={status}>{status}</Badge>
            <Badge variant="active">Membership Active</Badge>
          </div>
        </div>

        {/* Schedule Status Banner */}
        {isSubmissionClosed ? (
          <div className="mb-6 p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-center space-x-3 text-amber-300 text-sm">
            <Lock className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <strong className="block font-bold">Project submission deadline has passed.</strong>
              <span className="text-xs text-textSecondary">Submissions and edits are closed for this event.</span>
            </div>
          </div>
        ) : (
          <div className="mb-6 p-3.5 rounded-2xl bg-primaryEmerald/10 border border-primaryEmerald/30 flex items-center space-x-3 text-xs text-primaryEmerald font-semibold">
            <Clock className="w-4.5 h-4.5 shrink-0 text-accentEmerald" />
            <span>{deadlineStatus.message}</span>
            {competition.submission_deadline_at && (
              <span className="text-textSecondary font-normal ml-auto">
                Deadline: {formatDateTime(competition.submission_deadline_at)}
              </span>
            )}
          </div>
        )}

        {/* Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="flex items-center space-x-4 border-borderDark/80">
            <div className="w-12 h-12 rounded-2xl bg-accentEmerald/15 flex items-center justify-center text-accentEmerald">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Registration Status</p>
              <p className="text-lg font-extrabold text-textMain">Registered</p>
            </div>
          </Card>

          <Card className="flex items-center space-x-4 border-borderDark/80">
            <div className="w-12 h-12 rounded-2xl bg-primaryEmerald/15 flex items-center justify-center text-primaryEmerald">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Submission Status</p>
              <p className="text-lg font-extrabold text-textMain">
                {submission ? 'Submitted' : 'Not Submitted'}
              </p>
            </div>
          </Card>

          <Card className="flex items-center space-x-4 border-borderDark/80">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 flex items-center justify-center text-blue-400">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Event Date</p>
              <p className="text-lg font-extrabold text-textMain">{formatDate(competition.event_date)}</p>
            </div>
          </Card>
        </div>

        {/* Submission Action Card */}
        <Card className="border-borderDark/80">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-borderDark/60">
            <h2 className="text-xl font-bold text-textMain tracking-tight">Your Project Submission</h2>
            {submission && <Badge variant="submitted">Submitted</Badge>}
          </div>

          {!submission ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-cardDark border border-borderDark flex items-center justify-center mx-auto mb-3 text-primaryEmerald">
                {isSubmissionClosed ? <Lock className="w-7 h-7 text-blue-400" /> : <PlusCircle className="w-7 h-7" />}
              </div>
              <h3 className="text-lg font-bold text-textMain">
                {isSubmissionClosed ? 'Submissions Closed' : 'No project submitted yet'}
              </h3>
              <p className="text-textSecondary text-sm max-w-md mx-auto mt-1 mb-6">
                {isSubmissionClosed
                  ? 'Project submissions are closed because the deadline has passed or the competition has ended.'
                  : 'Submit your project title, problem statement, proposed solution, tech stack, and GitHub repository.'}
              </p>
              {!isSubmissionClosed && (
                <Link to={`/join/${slug}/submit`}>
                  <Button variant="primary" size="lg" icon={PlusCircle}>
                    Submit Your Project
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-accentEmerald uppercase tracking-wider">
                  Project Title
                </span>
                <h3 className="text-2xl font-extrabold text-textMain mt-1">
                  {submission.project_title}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-bgDark p-4 rounded-xl border border-borderDark/60">
                  <span className="text-xs font-bold text-textSecondary uppercase tracking-wider block mb-1">
                    Problem Statement
                  </span>
                  <p className="text-textSecondary text-sm line-clamp-4 leading-relaxed">
                    {submission.problem_statement}
                  </p>
                </div>

                <div className="bg-bgDark p-4 rounded-xl border border-borderDark/60">
                  <span className="text-xs font-bold text-textSecondary uppercase tracking-wider block mb-1">
                    Proposed Solution
                  </span>
                  <p className="text-textSecondary text-sm line-clamp-4 leading-relaxed">
                    {submission.proposed_solution}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-borderDark/60 flex items-center justify-end space-x-3">
                <Link to={`/join/${slug}/my-submission`}>
                  <Button variant="primary" icon={Eye}>
                    View Details & Evaluation Results
                  </Button>
                </Link>
                {!isSubmissionClosed && (
                  <Link to={`/join/${slug}/submit`}>
                    <Button variant="outline" icon={Edit3}>
                      Edit Submission
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
};
