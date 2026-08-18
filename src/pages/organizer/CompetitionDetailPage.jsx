import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionById, getCompetitionParticipants } from '../../services/competitionService';
import { getCompetitionSubmissions } from '../../services/submissionService';
import {
  createEvaluation,
  getCompetitionEvaluations,
  getCompetitionRankings
} from '../../services/evaluationService';
import {
  getCompetitionAIAnalyses,
  runFullAIAnalysis
} from '../../services/aiService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate, formatTechStack, formatProjectType, getEffectiveCompetitionStatus } from '../../utils/formatters';
import {
  Trophy, Users, FileText, Calendar, Copy, ExternalLink, Github, Check, UserCheck,
  Code, Filter, Monitor, Cpu, Layers, Star, Award, Edit3, X, Save, Sparkles, AlertTriangle, CheckCircle2, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

export const CompetitionDetailPage = () => {
  const { id } = useParams();
  const { user, isOrganizer } = useAuth();
  const navigate = useNavigate();

  const [competition, setCompetition] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [aiAnalyses, setAiAnalyses] = useState([]);
  const [rankingsData, setRankingsData] = useState({ ranked: [], unevaluated: [] });
  const [loading, setLoading] = useState(true);
  const [analyzingSubId, setAnalyzingSubId] = useState(null);

  const [activeTab, setActiveTab] = useState('submissions');
  const [typeFilter, setTypeFilter] = useState('all');
  const [aiFilter, setAiFilter] = useState('all');
  const [copied, setCopied] = useState(false);

  // Evaluation Modal State
  const [evalModalSub, setEvalModalSub] = useState(null);
  const [evalSaving, setEvalSaving] = useState(false);
  const [evalForm, setEvalForm] = useState({
    innovationScore: 0,
    technicalScore: 0,
    problemSolvingScore: 0,
    executionScore: 0,
    presentationScore: 0,
    feedback: ''
  });

  const loadDetail = async () => {
    try {
      const comp = await getCompetitionById(id);
      if (!comp) {
        toast.error('Competition not found');
        navigate('/organizer/dashboard');
        return;
      }
      setCompetition(comp);

      const [partsData, subsData, evalsData, ranksData, aiData] = await Promise.all([
        getCompetitionParticipants(id),
        getCompetitionSubmissions(id),
        getCompetitionEvaluations(id),
        getCompetitionRankings(id),
        getCompetitionAIAnalyses(id)
      ]);

      setParticipants(partsData);
      setSubmissions(subsData);
      setEvaluations(evalsData);
      setRankingsData(ranksData);
      setAiAnalyses(aiData);
    } catch (err) {
      toast.error(err.message || 'Failed to load competition details');
    }
  };

  useEffect(() => {
    if (!user || !isOrganizer) {
      navigate('/organizer/auth');
      return;
    }

    const init = async () => {
      setLoading(true);
      await loadDetail();
      setLoading(false);
    };

    init();
  }, [id, user, isOrganizer, navigate]);

  const handleCopyLink = () => {
    if (!competition) return;
    const link = `${window.location.origin}/join/${competition.slug}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Join link copied!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRunAIAnalysis = async (sub) => {
    if (!sub || !competition) return;
    setAnalyzingSubId(sub.id);
    try {
      await runFullAIAnalysis({
        competitionId: competition.id,
        submission: sub
      });
      toast.success('AI project analysis completed successfully!');
      await loadDetail();
    } catch (err) {
      toast.error(err.message || 'AI analysis failed');
    } finally {
      setAnalyzingSubId(null);
    }
  };

  const handleOpenEvaluationModal = (sub) => {
    const existing = evaluations.find(e => e.submission_id === sub.id);
    if (existing) {
      setEvalForm({
        innovationScore: existing.innovation_score,
        technicalScore: existing.technical_score,
        problemSolvingScore: existing.problem_solving_score,
        executionScore: existing.execution_score,
        presentationScore: existing.presentation_score,
        feedback: existing.feedback || ''
      });
    } else {
      setEvalForm({
        innovationScore: 0,
        technicalScore: 0,
        problemSolvingScore: 0,
        executionScore: 0,
        presentationScore: 0,
        feedback: ''
      });
    }
    setEvalModalSub(sub);
  };

  const handleApplyAISuggestedScores = (aiRecord) => {
    if (!aiRecord || !aiRecord.ai_suggested_scores) return;
    const scores = aiRecord.ai_suggested_scores;
    setEvalForm(prev => ({
      ...prev,
      innovationScore: scores.innovation_score || 0,
      technicalScore: scores.technical_score || 0,
      problemSolvingScore: scores.problem_solving_score || 0,
      executionScore: scores.execution_score || 0,
      presentationScore: scores.presentation_score || 0
    }));
    toast.success('AI suggested scores applied to evaluation form!');
  };

  const handleScoreChange = (field, value) => {
    const val = Math.min(10, Math.max(0, parseInt(value, 10) || 0));
    setEvalForm(prev => ({ ...prev, [field]: val }));
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!evalModalSub || !competition) return;

    setEvalSaving(true);
    try {
      await createEvaluation({
        competitionId: competition.id,
        submissionId: evalModalSub.id,
        organizerId: user.id,
        innovationScore: evalForm.innovationScore,
        technicalScore: evalForm.technicalScore,
        problemSolvingScore: evalForm.problemSolvingScore,
        executionScore: evalForm.executionScore,
        presentationScore: evalForm.presentationScore,
        feedback: evalForm.feedback
      });

      toast.success('Official project evaluation saved successfully!');
      setEvalModalSub(null);
      await loadDetail();
    } catch (err) {
      toast.error(err.message || 'Failed to save evaluation');
    } finally {
      setEvalSaving(false);
    }
  };

  const currentTotal =
    (evalForm.innovationScore || 0) +
    (evalForm.technicalScore || 0) +
    (evalForm.problemSolvingScore || 0) +
    (evalForm.executionScore || 0) +
    (evalForm.presentationScore || 0);

  const evalMap = new Map();
  evaluations.forEach(e => evalMap.set(e.submission_id, e));

  const aiMap = new Map();
  aiAnalyses.forEach(a => aiMap.set(a.submission_id, a));

  const filteredSubmissions = submissions.filter(sub => {
    if (typeFilter !== 'all' && sub.project_type !== typeFilter) return false;

    const aiRecord = aiMap.get(sub.id);
    if (aiFilter === 'ai_analyzed' && !aiRecord) return false;
    if (aiFilter === 'not_analyzed' && aiRecord) return false;
    if (aiFilter === 'high_similarity' && aiRecord?.similarity_data?.risk_level !== 'high') return false;
    if (aiFilter === 'medium_similarity' && aiRecord?.similarity_data?.risk_level !== 'medium') return false;

    return true;
  });

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Competition Management Hub..." />;
  }

  if (!competition) return null;

  const status = getEffectiveCompetitionStatus(competition);

  return (
    <div className="min-h-screen flex flex-col bg-bgDark">
      <Navbar competitionTitle={competition.title} slug={competition.slug} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-4">
          <Link to="/organizer/dashboard" className="text-xs font-semibold text-textSecondary hover:text-primaryEmerald transition-colors">
            ← Back to Dashboard
          </Link>
        </div>

        {/* Competition Banner Header */}
        <Card className="mb-8 border-primaryEmerald/30 bg-cardDark/90">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <Badge variant={status}>{status}</Badge>
                <span className="text-xs text-textSecondary flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-accentEmerald" />
                  {formatDate(competition.event_date)}
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-textMain tracking-tight">
                {competition.title}
              </h1>
              <p className="text-textSecondary text-sm max-w-3xl line-clamp-2">
                {competition.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center space-x-2 px-4 py-2.5 bg-bgDark hover:bg-borderDark/60 border border-borderDark rounded-xl text-xs font-semibold text-textMain transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-primaryEmerald" /> : <Copy className="w-4 h-4 text-accentEmerald" />}
                <span>{copied ? 'Link Copied' : 'Copy Join Link'}</span>
              </button>

              <Link to={`/join/${competition.slug}`} target="_blank">
                <Button variant="outline" size="md" icon={ExternalLink}>
                  View Event Page
                </Button>
              </Link>

              <Link to={`/organizer/competitions/${competition.id}/edit`}>
                <Button variant="secondary" size="md" icon={Edit3}>
                  Edit Event
                </Button>
              </Link>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-borderDark/60 text-center">
            <div>
              <p className="text-xs text-textSecondary font-medium">Registered Participants</p>
              <p className="text-xl font-extrabold text-primaryEmerald mt-0.5">{participants.length}</p>
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Projects Submitted</p>
              <p className="text-xl font-extrabold text-accentEmerald mt-0.5">{submissions.length}</p>
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">AI Analyzed</p>
              <p className="text-xl font-extrabold text-purple-400 mt-0.5">{aiAnalyses.length}</p>
            </div>
            <div>
              <p className="text-xs text-textSecondary font-medium">Evaluated Projects</p>
              <p className="text-xl font-extrabold text-blue-400 mt-0.5">{evaluations.length}</p>
            </div>
          </div>
        </Card>

        {/* Tab Navigation */}
        <div className="flex border-b border-borderDark mb-6">
          <button
            onClick={() => setActiveTab('submissions')}
            className={`flex items-center space-x-2 py-3 px-5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'submissions'
                ? 'border-primaryEmerald text-primaryEmerald'
                : 'border-transparent text-textSecondary hover:text-textMain'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Submissions Matrix ({submissions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('rankings')}
            className={`flex items-center space-x-2 py-3 px-5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'rankings'
                ? 'border-primaryEmerald text-primaryEmerald'
                : 'border-transparent text-textSecondary hover:text-textMain'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Rankings & Results ({rankingsData.ranked.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('participants')}
            className={`flex items-center space-x-2 py-3 px-5 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'participants'
                ? 'border-primaryEmerald text-primaryEmerald'
                : 'border-transparent text-textSecondary hover:text-textMain'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registered Participants ({participants.length})</span>
          </button>
        </div>

        {/* Tab Content 1: Submissions Matrix */}
        {activeTab === 'submissions' && (
          <div>
            {/* Filter Bar */}
            {submissions.length > 0 && (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-cardDark/60 p-4 rounded-2xl border border-borderDark">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-textSecondary flex items-center gap-1.5 uppercase tracking-wider">
                    <Filter className="w-4 h-4 text-primaryEmerald" />
                    Filters:
                  </span>

                  {/* Project Type Filter */}
                  <div className="flex flex-wrap gap-1.5 bg-bgDark p-1 rounded-xl border border-borderDark text-xs">
                    <button
                      type="button"
                      onClick={() => setTypeFilter('all')}
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                        typeFilter === 'all' ? 'bg-cardDark text-primaryEmerald shadow-sm' : 'text-textSecondary hover:text-textMain'
                      }`}
                    >
                      All Types ({submissions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTypeFilter('software')}
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                        typeFilter === 'software' ? 'bg-cardDark text-primaryEmerald shadow-sm' : 'text-textSecondary hover:text-textMain'
                      }`}
                    >
                      Software
                    </button>
                    <button
                      type="button"
                      onClick={() => setTypeFilter('hardware')}
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                        typeFilter === 'hardware' ? 'bg-cardDark text-primaryEmerald shadow-sm' : 'text-textSecondary hover:text-textMain'
                      }`}
                    >
                      Hardware
                    </button>
                    <button
                      type="button"
                      onClick={() => setTypeFilter('hybrid')}
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                        typeFilter === 'hybrid' ? 'bg-cardDark text-primaryEmerald shadow-sm' : 'text-textSecondary hover:text-textMain'
                      }`}
                    >
                      Hybrid
                    </button>
                  </div>
                </div>

                {/* AI & Similarity Filter */}
                <div className="flex flex-wrap gap-1.5 bg-bgDark p-1 rounded-xl border border-borderDark text-xs">
                  <button
                    type="button"
                    onClick={() => setAiFilter('all')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      aiFilter === 'all' ? 'bg-cardDark text-purple-400 shadow-sm' : 'text-textSecondary hover:text-textMain'
                    }`}
                  >
                    All AI States
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiFilter('ai_analyzed')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      aiFilter === 'ai_analyzed' ? 'bg-cardDark text-purple-400 shadow-sm' : 'text-textSecondary hover:text-textMain'
                    }`}
                  >
                    AI Analyzed ({aiAnalyses.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiFilter('high_similarity')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      aiFilter === 'high_similarity' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-textSecondary hover:text-textMain'
                    }`}
                  >
                    ⚠️ High Similarity ({aiAnalyses.filter(a => a.similarity_data?.risk_level === 'high').length})
                  </button>
                </div>
              </div>
            )}

            {filteredSubmissions.length === 0 ? (
              <Card className="text-center py-12 border-dashed border-borderDark">
                <FileText className="w-12 h-12 text-textSecondary/40 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-textMain">No submissions matching current filter criteria</h3>
                <p className="text-textSecondary text-sm mt-1">
                  Try adjusting the project type or AI analysis state filters above.
                </p>
              </Card>
            ) : (
              <div className="space-y-6">
                {filteredSubmissions.map((sub) => {
                  const techList = formatTechStack(sub.tech_stack);
                  const projectTypeLabel = formatProjectType(sub.project_type);
                  const existingEval = evalMap.get(sub.id);
                  const aiRecord = aiMap.get(sub.id);
                  const isAnalyzing = analyzingSubId === sub.id;

                  const isHighSimilarity = aiRecord?.similarity_data?.risk_level === 'high';

                  return (
                    <Card key={sub.id} hoverEffect className={`border-borderDark/80 ${isHighSimilarity ? 'border-amber-500/50 bg-amber-950/10' : ''}`}>
                      {/* High Similarity Warning Banner */}
                      {isHighSimilarity && (
                        <div className="mb-4 p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-between gap-3 text-amber-300 text-xs font-semibold">
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>⚠️ High Conceptual Similarity Detected ({aiRecord.similarity_data.similarity_percentage}%)</span>
                          </div>
                          <span className="text-textSecondary text-[11px] font-normal hidden sm:inline">
                            Review recommended before final evaluation
                          </span>
                        </div>
                      )}

                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 pb-4 border-b border-borderDark/60">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <h3 className="text-xl font-bold text-textMain tracking-tight">
                              {sub.project_title}
                            </h3>
                            <Badge variant="submitted">Submitted</Badge>

                            {/* Project Type Badge */}
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-bgDark border border-borderDark text-textMain">
                              {sub.project_type === 'software' && <Monitor className="w-3.5 h-3.5 text-primaryEmerald mr-1.5" />}
                              {sub.project_type === 'hardware' && <Cpu className="w-3.5 h-3.5 text-accentEmerald mr-1.5" />}
                              {sub.project_type === 'hybrid' && <Layers className="w-3.5 h-3.5 text-blue-400 mr-1.5" />}
                              {projectTypeLabel}
                            </span>

                            {/* AI Suggested Score Badge */}
                            {aiRecord ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/15 border border-purple-500/40 text-purple-300">
                                <Sparkles className="w-3.5 h-3.5 mr-1 text-purple-400" />
                                AI Suggested: {aiRecord.ai_suggested_scores?.total_score || '38'}/50
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-bgDark border border-borderDark text-textSecondary">
                                AI Not Analyzed
                              </span>
                            )}

                            {/* Official Human Evaluation Badge */}
                            {existingEval ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primaryEmerald/15 border border-primaryEmerald/40 text-primaryEmerald">
                                <Star className="w-3.5 h-3.5 mr-1 text-primaryEmerald fill-primaryEmerald" />
                                Official Score: {existingEval.total_score}/50
                              </span>
                            ) : null}
                          </div>

                          <p className="text-xs text-textSecondary">
                            Submitted by <span className="text-textMain font-semibold">{sub.participants?.full_name || 'Participant'}</span>
                            {sub.participants?.team_name ? ` • Team: ${sub.participants.team_name}` : ''}
                            {` • ${formatDate(sub.created_at)}`}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {sub.project_type !== 'hardware' && sub.github_url && (
                            <a
                              href={sub.github_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center space-x-1.5 px-3 py-1.5 bg-bgDark hover:bg-borderDark/60 border border-borderDark rounded-xl text-xs font-semibold text-textMain transition-colors"
                            >
                              <Github className="w-4 h-4 text-textSecondary" />
                              <span>GitHub</span>
                            </a>
                          )}

                          {sub.project_type !== 'hardware' && sub.demo_url && (
                            <a
                              href={sub.demo_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center space-x-1.5 px-3 py-1.5 bg-primaryEmerald/10 hover:bg-primaryEmerald/20 border border-primaryEmerald/30 rounded-xl text-xs font-semibold text-primaryEmerald transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Live Demo</span>
                            </a>
                          )}

                          {/* AI Trigger Button */}
                          <button
                            type="button"
                            onClick={() => handleRunAIAnalysis(sub)}
                            disabled={isAnalyzing}
                            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                              aiRecord
                                ? 'bg-purple-950/40 hover:bg-purple-900/60 border-purple-500/40 text-purple-300'
                                : 'bg-purple-600 hover:bg-purple-500 border-purple-500 text-white'
                            }`}
                          >
                            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                            <span>{isAnalyzing ? 'Analyzing...' : aiRecord ? 'Re-analyze' : 'AI Analyze'}</span>
                          </button>

                          {/* Human Evaluate Button */}
                          <Button
                            variant={existingEval ? 'outline' : 'primary'}
                            size="sm"
                            icon={existingEval ? Edit3 : Star}
                            onClick={() => handleOpenEvaluationModal(sub)}
                          >
                            {existingEval ? 'Edit Evaluation' : 'Evaluate'}
                          </Button>
                        </div>
                      </div>

                      {/* Content Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-4">
                        <div className="bg-bgDark/50 p-4 rounded-xl border border-borderDark/60">
                          <span className="text-xs font-bold text-accentEmerald uppercase tracking-wider block mb-1">
                            Problem Statement
                          </span>
                          <p className="text-textSecondary leading-relaxed whitespace-pre-line">
                            {sub.problem_statement}
                          </p>
                        </div>

                        <div className="bg-bgDark/50 p-4 rounded-xl border border-borderDark/60">
                          <span className="text-xs font-bold text-primaryEmerald uppercase tracking-wider block mb-1">
                            Proposed Solution
                          </span>
                          <p className="text-textSecondary leading-relaxed whitespace-pre-line">
                            {sub.proposed_solution}
                          </p>
                        </div>
                      </div>

                      {/* AI Structured Insight Box */}
                      {aiRecord && (
                        <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/30">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
                              <Sparkles className="w-4 h-4" />
                              <span>AI Project Analysis & Similarity Report</span>
                            </div>
                            <span className="text-[11px] font-mono text-purple-300 font-bold">
                              Similarity: {aiRecord.similarity_data?.similarity_percentage || 0}% ({aiRecord.similarity_data?.risk_level?.toUpperCase() || 'LOW'})
                            </span>
                          </div>

                          <p className="text-xs text-textSecondary leading-relaxed mb-3">
                            {aiRecord.ai_summary}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3">
                            <div className="bg-bgDark/60 p-3 rounded-lg border border-borderDark">
                              <span className="font-bold text-primaryEmerald block mb-1">Key Strengths & Signals:</span>
                              <ul className="list-disc list-inside text-textSecondary space-y-0.5">
                                {(aiRecord.analysis_json?.strengths || []).map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="bg-bgDark/60 p-3 rounded-lg border border-borderDark">
                              <span className="font-bold text-amber-400 block mb-1">Similarity Check Note:</span>
                              <p className="text-textSecondary leading-relaxed">
                                {aiRecord.similarity_data?.reason || 'No conceptual duplication detected.'}
                              </p>
                            </div>
                          </div>

                          {/* Potentially Similar Projects Detail List */}
                          {aiRecord.similarity_data?.similar_projects && aiRecord.similarity_data.similar_projects.length > 0 ? (
                            <div className="bg-bgDark/80 p-3 rounded-lg border border-borderDark text-xs mt-2">
                              <span className="font-bold text-amber-300 block mb-2 uppercase tracking-wider">
                                Potentially Similar Projects in this Event ({aiRecord.similarity_data.similar_projects.length})
                              </span>
                              <div className="space-y-2">
                                {aiRecord.similarity_data.similar_projects.map((proj, idx) => (
                                  <div key={idx} className="p-2.5 bg-cardDark rounded-lg border border-borderDark/60">
                                    <div className="flex items-center justify-between font-bold text-textMain">
                                      <span>{idx + 1}. "{proj.project_title}"</span>
                                      <span className="text-amber-400 font-mono">Similarity: {proj.similarity_percentage}% ({proj.risk_level?.toUpperCase()})</span>
                                    </div>
                                    <p className="text-textSecondary text-[11px] mt-1">
                                      Reason: {proj.reason}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      )}

                      {/* Tech Stack */}
                      {techList.length > 0 && (
                        <div className="mt-4 pt-3 flex flex-wrap items-center gap-2">
                          <Code className="w-4 h-4 text-textSecondary mr-1" />
                          <span className="text-xs font-semibold text-textSecondary">Tech Stack:</span>
                          {techList.map((tech, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-0.5 rounded-lg bg-bgDark border border-borderDark text-xs font-medium text-textMain"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab Content 2: Rankings & Results */}
        {activeTab === 'rankings' && (
          <div className="space-y-6">
            <Card className="p-0 overflow-hidden">
              <div className="p-5 bg-cardDark border-b border-borderDark flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-textMain flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-accentEmerald" />
                    Official Competition Leaderboard
                  </h3>
                  <p className="text-xs text-textSecondary mt-0.5">
                    Calculated scores and standings based on evaluated submissions.
                  </p>
                </div>
                <div className="text-xs font-semibold text-primaryEmerald bg-primaryEmerald/10 px-3 py-1 rounded-full border border-primaryEmerald/30">
                  {rankingsData.ranked.length} Projects Ranked
                </div>
              </div>

              {rankingsData.ranked.length === 0 ? (
                <div className="text-center py-12">
                  <Award className="w-12 h-12 text-textSecondary/40 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-textMain">No projects evaluated yet</h3>
                  <p className="text-textSecondary text-sm mt-1">
                    Evaluate project submissions in the Submissions Matrix tab to generate the official rankings.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-textSecondary">
                    <thead className="bg-bgDark/90 text-xs text-textMain uppercase font-bold border-b border-borderDark">
                      <tr>
                        <th className="px-6 py-4">Rank</th>
                        <th className="px-6 py-4">Project Title</th>
                        <th className="px-6 py-4">Participant / Team</th>
                        <th className="px-6 py-4">Project Type</th>
                        <th className="px-6 py-4">Official Score (/50)</th>
                        <th className="px-6 py-4">Feedback</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-borderDark/60">
                      {rankingsData.ranked.map((item) => {
                        const projectTypeLabel = formatProjectType(item.project_type);
                        const isTop3 = item.rank <= 3;

                        return (
                          <tr key={item.id} className={`hover:bg-bgDark/40 transition-colors ${isTop3 ? 'bg-primaryEmerald/5' : ''}`}>
                            <td className="px-6 py-4 font-extrabold text-textMain">
                              <span className="inline-flex items-center">
                                {item.rank === 1 && <span className="text-xl mr-1.5" title="1st Place">🥇</span>}
                                {item.rank === 2 && <span className="text-xl mr-1.5" title="2nd Place">🥈</span>}
                                {item.rank === 3 && <span className="text-xl mr-1.5" title="3rd Place">🥉</span>}
                                <span className={isTop3 ? 'text-primaryEmerald font-extrabold text-base' : 'text-textMain'}>
                                  #{item.rank}
                                </span>
                              </span>
                            </td>
                            <td className="px-6 py-4 font-bold text-textMain">{item.project_title}</td>
                            <td className="px-6 py-4">
                              <span className="font-semibold text-textMain">{item.participants?.full_name || 'Participant'}</span>
                              {item.participants?.team_name ? (
                                <span className="block text-xs text-textSecondary">Team: {item.participants.team_name}</span>
                              ) : null}
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-bgDark border border-borderDark text-textMain">
                                {item.project_type === 'software' && <Monitor className="w-3.5 h-3.5 text-primaryEmerald mr-1.5" />}
                                {item.project_type === 'hardware' && <Cpu className="w-3.5 h-3.5 text-accentEmerald mr-1.5" />}
                                {item.project_type === 'hybrid' && <Layers className="w-3.5 h-3.5 text-blue-400 mr-1.5" />}
                                {projectTypeLabel}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-mono font-bold text-accentEmerald text-base">
                              {item.total_score} <span className="text-xs text-textSecondary font-normal">/ 50</span>
                            </td>
                            <td className="px-6 py-4 text-xs max-w-xs truncate text-textSecondary">
                              {item.evaluation?.feedback || '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            {rankingsData.unevaluated.length > 0 && (
              <div className="text-xs text-textSecondary text-right">
                {rankingsData.unevaluated.length} project(s) pending evaluation in this competition.
              </div>
            )}
          </div>
        )}

        {/* Tab Content 3: Participants Roster */}
        {activeTab === 'participants' && (
          <Card className="p-0 overflow-hidden">
            {participants.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-textSecondary/40 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-textMain">No participants registered yet</h3>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-textSecondary">
                  <thead className="bg-bgDark/80 text-xs text-textMain uppercase font-bold border-b border-borderDark">
                    <tr>
                      <th className="px-6 py-4">Participant Name</th>
                      <th className="px-6 py-4">Team Name (Event Specific)</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Registration Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderDark/60">
                    {participants.map((part) => (
                      <tr key={part.id} className="hover:bg-bgDark/40 transition-colors">
                        <td className="px-6 py-4 font-semibold text-textMain flex items-center space-x-2">
                          <UserCheck className="w-4 h-4 text-accentEmerald" />
                          <span>{part.full_name}</span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-textMain">{part.team_name || '—'}</td>
                        <td className="px-6 py-4 font-mono text-xs">{part.email}</td>
                        <td className="px-6 py-4 text-xs">{formatDate(part.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}
      </main>

      {/* EVALUATION MODAL WITH SEPARATE AI SUGGESTIONS VS HUMAN JUDGE SCORES */}
      {evalModalSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-cardDark border border-borderDark rounded-2xl shadow-2xl overflow-hidden my-8">
            <div className="p-5 border-b border-borderDark flex items-center justify-between bg-bgDark">
              <div>
                <h3 className="text-lg font-extrabold text-textMain flex items-center gap-2">
                  <Star className="w-5 h-5 text-primaryEmerald fill-primaryEmerald" />
                  Official Project Evaluation & AI Assistant
                </h3>
                <p className="text-xs text-textSecondary mt-0.5">
                  Project: <strong className="text-textMain">{evalModalSub.project_title}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEvalModalSub(null)}
                className="p-1 rounded-lg text-textSecondary hover:text-textMain hover:bg-borderDark/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvaluation} className="p-6 space-y-5">
              {/* AI Suggested Evaluation vs Human Judge Box */}
              {aiMap.get(evalModalSub.id) ? (
                <div className="p-4 rounded-xl bg-purple-950/25 border border-purple-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      AI Suggested Evaluation (Assistant)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleApplyAISuggestedScores(aiMap.get(evalModalSub.id))}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      Apply AI Scores to Form
                    </button>
                  </div>

                  {/* AI Suggested Breakdown */}
                  <div className="grid grid-cols-5 gap-2 text-center text-xs font-mono bg-bgDark/80 p-2.5 rounded-lg border border-borderDark">
                    <div>
                      <span className="text-[10px] text-textSecondary block font-sans">Innovation</span>
                      <strong className="text-purple-300">{aiMap.get(evalModalSub.id).ai_suggested_scores?.innovation_score}/10</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-textSecondary block font-sans">Technical</span>
                      <strong className="text-purple-300">{aiMap.get(evalModalSub.id).ai_suggested_scores?.technical_score}/10</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-textSecondary block font-sans">Problem</span>
                      <strong className="text-purple-300">{aiMap.get(evalModalSub.id).ai_suggested_scores?.problem_solving_score}/10</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-textSecondary block font-sans">Execution</span>
                      <strong className="text-purple-300">{aiMap.get(evalModalSub.id).ai_suggested_scores?.execution_score}/10</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-textSecondary block font-sans">Presentation</span>
                      <strong className="text-purple-300">{aiMap.get(evalModalSub.id).ai_suggested_scores?.presentation_score}/10</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-bgDark border border-borderDark flex items-center justify-between">
                  <span className="text-xs text-textSecondary">AI evaluation has not been run for this submission yet.</span>
                  <button
                    type="button"
                    onClick={() => handleRunAIAnalysis(evalModalSub)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition-colors"
                  >
                    Run AI Analysis
                  </button>
                </div>
              )}

              {/* Human Judge Score Inputs */}
              <div>
                <span className="text-xs font-extrabold uppercase text-primaryEmerald tracking-wider block mb-3">
                  Human Judge Official Evaluation (Final Authority)
                </span>

                <div className="space-y-3">
                  {/* 1. Innovation */}
                  <div className="flex items-center justify-between bg-bgDark/50 p-3 rounded-xl border border-borderDark/60">
                    <div>
                      <label className="block text-xs font-bold text-textMain uppercase tracking-wider">
                        Innovation (0–10)
                      </label>
                      <span className="text-xs text-textSecondary">Originality & novelty of the idea</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={evalForm.innovationScore}
                      onChange={(e) => handleScoreChange('innovationScore', e.target.value)}
                      className="w-16 text-center font-mono font-bold py-1.5 bg-bgDark border border-borderDark rounded-xl text-primaryEmerald text-base focus:outline-none focus:border-primaryEmerald"
                      required
                    />
                  </div>

                  {/* 2. Technical Implementation */}
                  <div className="flex items-center justify-between bg-bgDark/50 p-3 rounded-xl border border-borderDark/60">
                    <div>
                      <label className="block text-xs font-bold text-textMain uppercase tracking-wider">
                        Technical Implementation (0–10)
                      </label>
                      <span className="text-xs text-textSecondary">Code quality, architecture & engineering</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={evalForm.technicalScore}
                      onChange={(e) => handleScoreChange('technicalScore', e.target.value)}
                      className="w-16 text-center font-mono font-bold py-1.5 bg-bgDark border border-borderDark rounded-xl text-primaryEmerald text-base focus:outline-none focus:border-primaryEmerald"
                      required
                    />
                  </div>

                  {/* 3. Problem Solving */}
                  <div className="flex items-center justify-between bg-bgDark/50 p-3 rounded-xl border border-borderDark/60">
                    <div>
                      <label className="block text-xs font-bold text-textMain uppercase tracking-wider">
                        Problem Solving (0–10)
                      </label>
                      <span className="text-xs text-textSecondary">Impact & effectiveness of the solution</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={evalForm.problemSolvingScore}
                      onChange={(e) => handleScoreChange('problemSolvingScore', e.target.value)}
                      className="w-16 text-center font-mono font-bold py-1.5 bg-bgDark border border-borderDark rounded-xl text-primaryEmerald text-base focus:outline-none focus:border-primaryEmerald"
                      required
                    />
                  </div>

                  {/* 4. Project Execution */}
                  <div className="flex items-center justify-between bg-bgDark/50 p-3 rounded-xl border border-borderDark/60">
                    <div>
                      <label className="block text-xs font-bold text-textMain uppercase tracking-wider">
                        Project Execution (0–10)
                      </label>
                      <span className="text-xs text-textSecondary">Working demo, completeness & execution</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={evalForm.executionScore}
                      onChange={(e) => handleScoreChange('executionScore', e.target.value)}
                      className="w-16 text-center font-mono font-bold py-1.5 bg-bgDark border border-borderDark rounded-xl text-primaryEmerald text-base focus:outline-none focus:border-primaryEmerald"
                      required
                    />
                  </div>

                  {/* 5. Presentation */}
                  <div className="flex items-center justify-between bg-bgDark/50 p-3 rounded-xl border border-borderDark/60">
                    <div>
                      <label className="block text-xs font-bold text-textMain uppercase tracking-wider">
                        Presentation & Pitch (0–10)
                      </label>
                      <span className="text-xs text-textSecondary">Clarity of explanation & demonstration</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={evalForm.presentationScore}
                      onChange={(e) => handleScoreChange('presentationScore', e.target.value)}
                      className="w-16 text-center font-mono font-bold py-1.5 bg-bgDark border border-borderDark rounded-xl text-primaryEmerald text-base focus:outline-none focus:border-primaryEmerald"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Total Score Indicator */}
              <div className="p-4 bg-primaryEmerald/10 border border-primaryEmerald/30 rounded-xl flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-primaryEmerald tracking-wider">
                  Official Human Judge Total
                </span>
                <span className="text-2xl font-black font-mono text-primaryEmerald">
                  {currentTotal} <span className="text-sm font-normal text-textSecondary">/ 50</span>
                </span>
              </div>

              {/* Optional Feedback */}
              <div>
                <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">
                  Judge Feedback (Optional)
                </label>
                <textarea
                  rows={3}
                  value={evalForm.feedback}
                  onChange={(e) => setEvalForm(prev => ({ ...prev, feedback: e.target.value }))}
                  placeholder="Provide constructive feedback or recommendations for the team..."
                  className="w-full px-3.5 py-2.5 bg-bgDark border border-borderDark rounded-xl text-textMain text-sm focus:outline-none focus:border-primaryEmerald"
                />
              </div>

              {/* Modal Controls */}
              <div className="pt-2 flex items-center justify-end space-x-3">
                <Button type="button" variant="ghost" onClick={() => setEvalModalSub(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={evalSaving} icon={Save}>
                  Save Official Evaluation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
