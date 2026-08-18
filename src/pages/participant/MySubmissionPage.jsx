import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionBySlug, getParticipantById } from '../../services/competitionService';
import { getParticipantSubmission } from '../../services/submissionService';
import { getParticipantEvaluation, getPublicCompetitionLeaderboard } from '../../services/evaluationService';
import { getAIAnalysisForSubmission } from '../../services/aiService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatTechStack, formatProjectType, getSubmissionDeadlineStatus, getEffectiveCompetitionStatus } from '../../utils/formatters';
import {
  FileText, Edit3, Github, ExternalLink, Calendar, Code, CheckCircle, Cpu, Monitor,
  Layers, Trophy, Star, MessageSquare, Award, Sparkles, Lightbulb, CheckCircle2, AlertTriangle, ShieldCheck, UserCheck, Lock
} from 'lucide-react';
import toast from 'react-hot-toast';

export const MySubmissionPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isParticipant } = useAuth();

  const [competition, setCompetition] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [evalResult, setEvalResult] = useState(null);
  const [aiAnalysisRecord, setAiAnalysisRecord] = useState(null);
  const [participantInfo, setParticipantInfo] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !isParticipant || !user.membership_id) {
      navigate(`/join/${slug}/auth`);
      return;
    }

    const loadSub = async () => {
      try {
        setLoading(true);
        const comp = await getCompetitionBySlug(slug);
        if (!comp) {
          toast.error('Competition not found');
          navigate('/');
          return;
        }
        setCompetition(comp);

        // Fetch participant row for current event to display accurate event-specific name & team
        try {
          const pInfo = await getParticipantById(user.membership_id);
          setParticipantInfo(pInfo);
        } catch (_) {}

        // Fetch participant's own submission
        const sub = await getParticipantSubmission(user.membership_id);
        setSubmission(sub);

        if (sub) {
          // Fetch AI Analysis & Evaluation for participant's own submission
          const [evalData, aiData] = await Promise.all([
            getParticipantEvaluation(user.membership_id, comp.id),
            getAIAnalysisForSubmission(sub.id)
          ]);

          setEvalResult(evalData);
          setAiAnalysisRecord(aiData);
        }

        // Fetch Public Leaderboard for this competition (Participant View)
        const leaderData = await getPublicCompetitionLeaderboard(comp.id, user.membership_id);
        setLeaderboard(leaderData);

      } catch (err) {
        toast.error(err.message || 'Failed to load submission details');
      } finally {
        setLoading(false);
      }
    };

    loadSub();
  }, [slug, user, isParticipant, navigate]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Submission & Leaderboard..." />;
  }

  if (!competition) return null;

  const techList = submission ? formatTechStack(submission.tech_stack) : [];
  const projectTypeLabel = submission ? formatProjectType(submission.project_type) : '';
  const isHardware = submission?.project_type === 'hardware';
  const evaluation = evalResult?.evaluation;
  const rank = evalResult?.rank;

  const displayName = participantInfo?.full_name || user.full_name;
  const displayTeam = participantInfo?.team_name || user.team_name;

  return (
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar competitionTitle={competition.title} slug={slug} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link to={`/join/${slug}/workspace`} className="text-xs font-semibold text-textSecondary hover:text-primaryEmerald transition-colors">
            ← Back to Workspace
          </Link>

          {submission && !getSubmissionDeadlineStatus(competition)?.isAllowed ? (
            <span className="text-xs text-textSecondary flex items-center gap-1.5 px-3 py-1.5 bg-cardDark border border-borderDark rounded-xl">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Submissions Closed
            </span>
          ) : submission ? (
            <Link to={`/join/${slug}/submit`}>
              <Button variant="outline" size="sm" icon={Edit3}>
                Edit Project
              </Button>
            </Link>
          ) : null}
        </div>

        {/* SECTION 1: PARTICIPANT'S OWN SUBMISSION & EVALUATION RESULT */}
        {!submission ? (
          /* State 1: Not Submitted Yet */
          <Card className="mb-8 border-borderDark text-center py-10">
            <FileText className="w-12 h-12 text-textSecondary/40 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-textMain">You have not submitted a project yet</h2>
            <p className="text-textSecondary text-sm max-w-md mx-auto mt-1 mb-6">
              Submit your project title, problem statement, proposed solution, and tech stack to participate in this competition.
            </p>
            <Link to={`/join/${slug}/submit`}>
              <Button variant="primary" size="md">
                Submit Your Project
              </Button>
            </Link>
          </Card>
        ) : !evaluation ? (
          /* State 2: Submitted but Pending Evaluation */
          <div className="mb-8 p-5 rounded-2xl bg-cardDark border border-borderDark flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-primaryEmerald/15 flex items-center justify-center text-primaryEmerald shrink-0">
              <Star className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-textMain">Your project has not been evaluated yet</h3>
              <p className="text-textSecondary text-sm mt-0.5">
                Your project submission has been received. Official scores and feedback will appear here once the competition judge completes evaluation.
              </p>
            </div>
          </div>
        ) : (
          /* State 3: Evaluated — Show Full Own Result */
          <Card className="mb-8 border-primaryEmerald/50 bg-gradient-to-br from-cardDark via-cardDark to-primaryEmerald/10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-borderDark/60">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primaryEmerald/15 border border-primaryEmerald/30 text-primaryEmerald text-xs font-bold mb-2">
                  <Trophy className="w-4 h-4 text-accentEmerald" />
                  <span>Your Official Evaluation Result</span>
                </div>
                <h2 className="text-2xl font-extrabold text-textMain tracking-tight">
                  Official Score & Standing
                </h2>
              </div>

              <div className="flex items-center space-x-4">
                {rank && (
                  <div className="text-center px-4 py-2 bg-bgDark border border-borderDark rounded-2xl">
                    <span className="text-xs text-textSecondary font-semibold block uppercase">Your Rank</span>
                    <span className="text-2xl font-extrabold text-accentEmerald flex items-center justify-center">
                      {rank === 1 && '🥇 '}
                      {rank === 2 && '🥈 '}
                      {rank === 3 && '🥉 '}
                      #{rank}
                    </span>
                  </div>
                )}

                <div className="text-center px-5 py-2 bg-primaryEmerald/15 border border-primaryEmerald/40 rounded-2xl">
                  <span className="text-xs text-primaryEmerald font-semibold block uppercase">Official Score</span>
                  <span className="text-3xl font-black font-mono text-primaryEmerald">
                    {evaluation.total_score} <span className="text-xs font-normal text-textSecondary">/ 50</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Individual Criterion Score Breakdown (OWN RESULT ONLY) */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 my-6">
              <div className="bg-bgDark/80 p-3 rounded-xl border border-borderDark/60 text-center">
                <span className="text-xs text-textSecondary font-semibold block truncate">Innovation</span>
                <span className="text-lg font-bold text-textMain font-mono">{evaluation.innovation_score}/10</span>
              </div>

              <div className="bg-bgDark/80 p-3 rounded-xl border border-borderDark/60 text-center">
                <span className="text-xs text-textSecondary font-semibold block truncate">Technical</span>
                <span className="text-lg font-bold text-textMain font-mono">{evaluation.technical_score}/10</span>
              </div>

              <div className="bg-bgDark/80 p-3 rounded-xl border border-borderDark/60 text-center">
                <span className="text-xs text-textSecondary font-semibold block truncate">Problem Solving</span>
                <span className="text-lg font-bold text-textMain font-mono">{evaluation.problem_solving_score}/10</span>
              </div>

              <div className="bg-bgDark/80 p-3 rounded-xl border border-borderDark/60 text-center">
                <span className="text-xs text-textSecondary font-semibold block truncate">Execution</span>
                <span className="text-lg font-bold text-textMain font-mono">{evaluation.execution_score}/10</span>
              </div>

              <div className="bg-bgDark/80 p-3 rounded-xl border border-borderDark/60 text-center">
                <span className="text-xs text-textSecondary font-semibold block truncate">Presentation</span>
                <span className="text-lg font-bold text-textMain font-mono">{evaluation.presentation_score}/10</span>
              </div>
            </div>

            {/* Judge Feedback (OWN RESULT ONLY) */}
            {evaluation.feedback && (
              <div className="bg-bgDark/70 p-4 rounded-xl border border-borderDark/80">
                <span className="text-xs font-bold text-accentEmerald uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Official Judge Feedback
                </span>
                <p className="text-textMain text-sm leading-relaxed whitespace-pre-line">
                  {evaluation.feedback}
                </p>
              </div>
            )}
          </Card>
        )}

        {/* AI PROJECT INSIGHT ANALYSIS CARD (OWN RESULT ONLY) */}
        {submission && aiAnalysisRecord && (
          <Card className="mb-8 border-purple-500/30 bg-purple-950/15">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-purple-500/20">
              <div className="flex items-center space-x-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>AI Project Insight Analysis (Assistant)</span>
              </div>
              <span className="text-[11px] font-semibold text-purple-300 bg-purple-900/40 px-2.5 py-0.5 rounded-full border border-purple-500/30">
                AI Suggested Total: {aiAnalysisRecord.ai_suggested_scores?.total_score || 38}/50
              </span>
            </div>

            {/* 1. AI Summary */}
            <div className="mb-6">
              <span className="text-xs font-bold text-purple-300 uppercase block tracking-wider mb-1">
                1. Executive AI Summary
              </span>
              <p className="text-sm text-textSecondary leading-relaxed bg-bgDark/60 p-3.5 rounded-xl border border-borderDark">
                {aiAnalysisRecord.ai_summary}
              </p>
            </div>

            {/* 2 & 3. Strengths and Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mb-6">
              <div className="bg-bgDark/60 p-4 rounded-xl border border-borderDark">
                <span className="font-bold text-primaryEmerald flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4" /> 2. Project Strengths & Technical Signals
                </span>
                <ul className="list-disc list-inside text-textSecondary space-y-1">
                  {(aiAnalysisRecord.analysis_json?.strengths || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-bgDark/60 p-4 rounded-xl border border-borderDark">
                <span className="font-bold text-amber-400 flex items-center gap-1.5 mb-2">
                  <Lightbulb className="w-4 h-4" /> 3. Areas for Improvement & Recommendations
                </span>
                <ul className="list-disc list-inside text-textSecondary space-y-1">
                  {(aiAnalysisRecord.analysis_json?.recommendations || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. AI Suggested Evaluation Scores Breakdown */}
            <div className="mb-6 bg-bgDark/70 p-4 rounded-xl border border-borderDark">
              <span className="text-xs font-bold text-purple-300 uppercase block tracking-wider mb-3">
                4. AI Suggested Evaluation Breakdown (Assistant Score)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                <div className="bg-cardDark p-2.5 rounded-lg border border-borderDark">
                  <span className="text-[10px] text-textSecondary font-semibold block">Innovation</span>
                  <span className="text-base font-extrabold font-mono text-purple-300">{aiAnalysisRecord.ai_suggested_scores?.innovation_score}/10</span>
                </div>
                <div className="bg-cardDark p-2.5 rounded-lg border border-borderDark">
                  <span className="text-[10px] text-textSecondary font-semibold block">Technical</span>
                  <span className="text-base font-extrabold font-mono text-purple-300">{aiAnalysisRecord.ai_suggested_scores?.technical_score}/10</span>
                </div>
                <div className="bg-cardDark p-2.5 rounded-lg border border-borderDark">
                  <span className="text-[10px] text-textSecondary font-semibold block">Problem Solving</span>
                  <span className="text-base font-extrabold font-mono text-purple-300">{aiAnalysisRecord.ai_suggested_scores?.problem_solving_score}/10</span>
                </div>
                <div className="bg-cardDark p-2.5 rounded-lg border border-borderDark">
                  <span className="text-[10px] text-textSecondary font-semibold block">Execution</span>
                  <span className="text-base font-extrabold font-mono text-purple-300">{aiAnalysisRecord.ai_suggested_scores?.execution_score}/10</span>
                </div>
                <div className="bg-cardDark p-2.5 rounded-lg border border-borderDark">
                  <span className="text-[10px] text-textSecondary font-semibold block">Presentation</span>
                  <span className="text-base font-extrabold font-mono text-purple-300">{aiAnalysisRecord.ai_suggested_scores?.presentation_score}/10</span>
                </div>
              </div>
            </div>

            {/* 5. Similar Project Concept Analysis */}
            <div className="bg-bgDark/70 p-4 rounded-xl border border-borderDark text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-accentEmerald uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> 5. Competition Similarity Check
                </span>
                <span className="font-mono text-textSecondary font-semibold">
                  Similarity: <strong className="text-textMain">{aiAnalysisRecord.similarity_data?.similarity_percentage || 0}%</strong> (Risk: {aiAnalysisRecord.similarity_data?.risk_level?.toUpperCase() || 'LOW'})
                </span>
              </div>

              {aiAnalysisRecord.similarity_data?.similar_projects && aiAnalysisRecord.similarity_data.similar_projects.length > 0 ? (
                <div className="mt-3 space-y-2">
                  <span className="font-bold text-amber-300 block text-xs">Potentially Similar Projects in this Competition:</span>
                  {aiAnalysisRecord.similarity_data.similar_projects.map((proj, idx) => (
                    <div key={idx} className="p-2.5 bg-bgDark rounded-lg border border-borderDark">
                      <div className="flex items-center justify-between font-bold text-textMain">
                        <span>{idx + 1}. "{proj.project_title}"</span>
                        <span className="text-amber-400 font-mono">Similarity: {proj.similarity_percentage}% ({proj.risk_level?.toUpperCase()})</span>
                      </div>
                      <p className="text-textSecondary text-[11px] mt-1">Reason: {proj.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-textSecondary leading-relaxed">
                  {aiAnalysisRecord.similarity_data?.reason || 'No significant conceptual overlap detected with other submitted projects in this competition.'}
                </p>
              )}
            </div>
          </Card>
        )}

        {/* Project Details Card */}
        {submission && (
          <Card className="border-primaryEmerald/30 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-borderDark/60">
              <div>
                <div className="flex items-center space-x-3 mb-1.5">
                  <Badge variant="submitted">Submission Verified</Badge>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-bgDark border border-borderDark text-textMain">
                    {submission.project_type === 'software' && <Monitor className="w-3.5 h-3.5 text-primaryEmerald mr-1.5" />}
                    {submission.project_type === 'hardware' && <Cpu className="w-3.5 h-3.5 text-accentEmerald mr-1.5" />}
                    {submission.project_type === 'hybrid' && <Layers className="w-3.5 h-3.5 text-blue-400 mr-1.5" />}
                    {projectTypeLabel}
                  </span>
                  <span className="text-xs text-textSecondary">
                    Submitted: {formatDate(submission.created_at)}
                  </span>
                </div>
                <h1 className="text-3xl font-extrabold text-textMain tracking-tight mt-1">
                  {submission.project_title}
                </h1>
                <p className="text-textSecondary text-sm mt-1">
                  Submitted by <span className="text-textMain font-semibold">{displayName}</span>
                  {displayTeam ? ` • Team: ${displayTeam}` : ''}
                </p>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                {!isHardware && submission.github_url && (
                  <a
                    href={submission.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-1.5 px-3.5 py-2 bg-bgDark hover:bg-borderDark/60 border border-borderDark rounded-xl text-xs font-semibold text-textMain transition-colors"
                  >
                    <Github className="w-4 h-4 text-textSecondary" />
                    <span>GitHub</span>
                  </a>
                )}
                {!isHardware && submission.demo_url && (
                  <a
                    href={submission.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-1.5 px-3.5 py-2 bg-primaryEmerald/10 hover:bg-primaryEmerald/20 border border-primaryEmerald/30 rounded-xl text-xs font-semibold text-primaryEmerald transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-bgDark/50 p-5 rounded-2xl border border-borderDark/60">
                <span className="text-xs font-bold text-accentEmerald uppercase tracking-wider block mb-2">
                  Problem Statement
                </span>
                <p className="text-textSecondary text-sm leading-relaxed whitespace-pre-line">
                  {submission.problem_statement}
                </p>
              </div>

              <div className="bg-bgDark/50 p-5 rounded-2xl border border-borderDark/60">
                <span className="text-xs font-bold text-primaryEmerald uppercase tracking-wider block mb-2">
                  Proposed Solution
                </span>
                <p className="text-textSecondary text-sm leading-relaxed whitespace-pre-line">
                  {submission.proposed_solution}
                </p>
              </div>

              {techList.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs font-bold text-textSecondary uppercase tracking-wider block mb-2">
                    Technologies / Components Used
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {techList.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-bgDark border border-borderDark text-xs font-semibold text-textMain rounded-xl"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* SECTION 2: OFFICIAL COMPETITION LEADERBOARD (PARTICIPANT VIEW) */}
        <Card className="p-0 overflow-hidden border-borderDark">
          <div className="p-5 bg-cardDark border-b border-borderDark flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-textMain flex items-center gap-2">
                <Trophy className="w-5 h-5 text-accentEmerald" />
                Official Competition Leaderboard
              </h3>
              <p className="text-xs text-textSecondary mt-0.5">
                Official standings calculated by human judge evaluation scores.
              </p>
            </div>
            <div className="text-xs font-semibold text-accentEmerald bg-accentEmerald/10 px-3 py-1 rounded-full border border-accentEmerald/30 font-mono">
              {leaderboard.length} Projects Ranked
            </div>
          </div>

          {leaderboard.length === 0 ? (
            <div className="text-center py-10">
              <Award className="w-10 h-10 text-textSecondary/40 mx-auto mb-2" />
              <p className="text-textSecondary text-sm font-semibold">No evaluated projects on the leaderboard yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-textSecondary">
                <thead className="bg-bgDark/90 text-xs text-textMain uppercase font-bold border-b border-borderDark">
                  <tr>
                    <th className="px-6 py-3.5">Rank</th>
                    <th className="px-6 py-3.5">Project Title</th>
                    <th className="px-6 py-3.5">Participant / Team</th>
                    <th className="px-6 py-3.5">Project Type</th>
                    <th className="px-6 py-3.5 text-right">Official Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderDark/60">
                  {leaderboard.map((item) => {
                    const isSelf = item.is_self;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isSelf
                            ? 'bg-primaryEmerald/15 border-l-4 border-l-primaryEmerald text-textMain font-semibold'
                            : 'hover:bg-bgDark/40'
                        }`}
                      >
                        <td className="px-6 py-4 font-extrabold text-textMain">
                          <span className="inline-flex items-center space-x-1.5">
                            {item.rank === 1 && <span className="text-lg">🥇</span>}
                            {item.rank === 2 && <span className="text-lg">🥈</span>}
                            {item.rank === 3 && <span className="text-lg">🥉</span>}
                            <span className={item.rank <= 3 ? 'text-primaryEmerald font-black text-base' : 'text-textMain'}>
                              #{item.rank}
                            </span>
                            {isSelf && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black bg-primaryEmerald text-bgDark uppercase tracking-wider">
                                YOU
                              </span>
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-bold text-textMain">
                          {item.project_title}
                        </td>

                        <td className="px-6 py-4">
                          <span className="font-semibold text-textMain">{item.participant_name}</span>
                          {item.team_name ? (
                            <span className="block text-xs text-textSecondary font-normal">Team: {item.team_name}</span>
                          ) : null}
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-bgDark border border-borderDark text-textMain">
                            {item.project_type === 'software' && <Monitor className="w-3.5 h-3.5 text-primaryEmerald mr-1.5" />}
                            {item.project_type === 'hardware' && <Cpu className="w-3.5 h-3.5 text-accentEmerald mr-1.5" />}
                            {item.project_type === 'hybrid' && <Layers className="w-3.5 h-3.5 text-blue-400 mr-1.5" />}
                            {formatProjectType(item.project_type)}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right font-mono font-extrabold text-accentEmerald text-base">
                          {item.total_score} <span className="text-xs text-textSecondary font-normal">/ 50</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
};
