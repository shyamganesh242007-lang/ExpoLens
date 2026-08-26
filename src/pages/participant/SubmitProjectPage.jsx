import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCompetitionBySlug, getParticipantById } from '../../services/competitionService';
import { submitProject, getParticipantSubmission } from '../../services/submissionService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { isValidUrl } from '../../utils/validators';
import { getEffectiveCompetitionStatus, getSubmissionDeadlineStatus, formatDateTime } from '../../utils/formatters';
import { Trophy, FileText, Code, Github, ExternalLink, Save, Cpu, Monitor, Layers, Lock, Eye, Users, Clock, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export const SubmitProjectPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isParticipant, loginUser } = useAuth();

  const [competition, setCompetition] = useState(null);
  const [loadingComp, setLoadingComp] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    projectTitle: '',
    projectType: '',
    teamName: user?.team_name || '',
    problemStatement: '',
    proposedSolution: '',
    techStack: '',
    githubUrl: '',
    demoUrl: ''
  });

  useEffect(() => {
    if (!user || !isParticipant || !user.membership_id) {
      navigate(`/join/${slug}/auth`);
      return;
    }

    const loadExisting = async () => {
      try {
        setLoadingComp(true);
        const comp = await getCompetitionBySlug(slug);
        if (!comp) {
          toast.error('Competition not found');
          navigate('/');
          return;
        }
        setCompetition(comp);

        // Fetch current participant membership details to get event-specific team_name
        let currentTeam = user.team_name || '';
        try {
          const partRow = await getParticipantById(user.membership_id);
          if (partRow) {
            currentTeam = partRow.team_name || '';
          }
        } catch (_) {}

        // Prefill existing submission if any
        const existingSub = await getParticipantSubmission(user.membership_id);
        if (existingSub) {
          const isHardwareSub = existingSub.project_type === 'hardware';
          setFormData({
            projectTitle: existingSub.project_title || '',
            projectType: existingSub.project_type || '',
            teamName: currentTeam,
            problemStatement: existingSub.problem_statement || '',
            proposedSolution: existingSub.proposed_solution || '',
            techStack: Array.isArray(existingSub.tech_stack) ? existingSub.tech_stack.join(', ') : '',
            githubUrl: isHardwareSub ? '' : (existingSub.github_url || ''),
            demoUrl: isHardwareSub ? '' : (existingSub.demo_url || '')
          });
        } else {
          setFormData(prev => ({ ...prev, teamName: currentTeam }));
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load submission form');
      } finally {
        setLoadingComp(false);
      }
    };

    loadExisting();
  }, [slug, user, isParticipant, navigate]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectProjectType = (type) => {
    setFormData(prev => ({
      ...prev,
      projectType: type,
      // Clear URL fields if switched to Hardware!
      githubUrl: type === 'hardware' ? '' : prev.githubUrl,
      demoUrl: type === 'hardware' ? '' : prev.demoUrl
    }));
  };

  const isCompleted = competition && getEffectiveCompetitionStatus(competition) === 'completed';
  const deadlineStatus = getSubmissionDeadlineStatus(competition);
  const isSubmissionBlocked = isCompleted || !deadlineStatus.isAllowed;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!competition || !user.membership_id) return;

    if (isSubmissionBlocked) {
      toast.error(deadlineStatus.message || 'Project submission deadline has passed.');
      return;
    }

    if (!formData.projectTitle || !formData.projectType || !formData.problemStatement || !formData.proposedSolution) {
      toast.error('Please complete all required fields (Title, Project Type, Problem Statement, Solution).');
      return;
    }

    if (!['software', 'hardware', 'hybrid'].includes(formData.projectType)) {
      toast.error('Please select a valid Project Type.');
      return;
    }

    const isHardware = formData.projectType === 'hardware';
    const finalGithubUrl = isHardware ? '' : formData.githubUrl;
    const finalDemoUrl = isHardware ? '' : formData.demoUrl;

    if (!isHardware && finalGithubUrl && !isValidUrl(finalGithubUrl)) {
      toast.error('Please enter a valid GitHub Repository URL (starting with http:// or https://)');
      return;
    }

    if (!isHardware && finalDemoUrl && !isValidUrl(finalDemoUrl)) {
      toast.error('Please enter a valid Demo URL (starting with http:// or https://)');
      return;
    }

    setSubmitting(true);
    try {
      const techArray = formData.techStack
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      await submitProject({
        competitionId: competition.id,
        participantId: user.membership_id,
        projectTitle: formData.projectTitle,
        projectType: formData.projectType,
        problemStatement: formData.problemStatement,
        proposedSolution: formData.proposedSolution,
        techStack: techArray,
        githubUrl: finalGithubUrl,
        demoUrl: finalDemoUrl,
        teamName: formData.teamName
      });

      // Update session user with new team_name for current event
      loginUser({ ...user, team_name: formData.teamName });

      toast.success('Project submitted successfully!');
      navigate(`/join/${slug}/my-submission`);
    } catch (err) {
      toast.error(err.message || 'Failed to save project submission');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingComp) {
    return <LoadingSpinner fullScreen label="Loading Submission Form..." />;
  }

  if (!competition) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <Navbar competitionTitle={competition.title} slug={slug} />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="mb-6 flex items-center justify-between">
          <Link to={`/join/${slug}/workspace`} className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center gap-1">
            ← Back to Workspace
          </Link>
        </div>

        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Submit / Edit Project Details
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Competition: <strong className="text-slate-900 font-semibold">{competition.title}</strong>
          </p>
        </div>

        {/* Schedule Status Banner */}
        {isSubmissionBlocked ? (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center space-x-3 text-amber-900 text-sm shadow-sm">
            <Lock className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong className="block font-bold">Project submission deadline has passed.</strong>
              <span className="text-xs text-slate-600">
                Submissions and edits are closed for this competition.
              </span>
            </div>
          </div>
        ) : (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center space-x-3 text-xs text-blue-800 font-semibold shadow-sm">
            <Clock className="w-4 h-4 shrink-0 text-blue-600" />
            <span>{deadlineStatus.message}</span>
            {competition.submission_deadline_at && (
              <span className="text-slate-500 font-normal ml-auto">
                Deadline: {formatDateTime(competition.submission_deadline_at)}
              </span>
            )}
          </div>
        )}

        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Team Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Team Name (Event Specific)
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="teamName"
                  value={formData.teamName}
                  onChange={handleChange}
                  placeholder="e.g. Team Alpha"
                  disabled={isSubmissionBlocked}
                  className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                    isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                  }`}
                />
              </div>
            </div>

            {/* Project Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Project Title *
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="projectTitle"
                  value={formData.projectTitle}
                  onChange={handleChange}
                  placeholder="e.g. AI-Powered Crop Disease Detection System"
                  disabled={isSubmissionBlocked}
                  className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                    isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                  }`}
                  required
                />
              </div>
            </div>

            {/* Project Type Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Project Type *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectProjectType('software')}
                  disabled={isSubmissionBlocked}
                  className={`p-4 rounded-2xl border text-left flex flex-col items-center justify-center gap-2 transition-all shadow-sm ${
                    formData.projectType === 'software'
                      ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-md'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  } ${isSubmissionBlocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <Monitor className="w-5 h-5 text-blue-600" />
                  <span className="text-xs font-semibold">Software</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectProjectType('hardware')}
                  disabled={isSubmissionBlocked}
                  className={`p-4 rounded-2xl border text-left flex flex-col items-center justify-center gap-2 transition-all shadow-sm ${
                    formData.projectType === 'hardware'
                      ? 'bg-amber-50 border-amber-500 text-amber-800 font-bold shadow-md'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  } ${isSubmissionBlocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <Cpu className="w-5 h-5 text-amber-600" />
                  <span className="text-xs font-semibold">Hardware</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectProjectType('hybrid')}
                  disabled={isSubmissionBlocked}
                  className={`p-4 rounded-2xl border text-left flex flex-col items-center justify-center gap-2 transition-all shadow-sm ${
                    formData.projectType === 'hybrid'
                      ? 'bg-purple-50 border-purple-500 text-purple-700 font-bold shadow-md'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  } ${isSubmissionBlocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <Layers className="w-5 h-5 text-purple-600" />
                  <span className="text-xs font-semibold">Hardware + Software</span>
                </button>
              </div>
            </div>

            {/* Problem Statement */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Problem Statement *
              </label>
              <textarea
                name="problemStatement"
                rows={4}
                value={formData.problemStatement}
                onChange={handleChange}
                placeholder="Explain the real-world problem your project addresses..."
                disabled={isSubmissionBlocked}
                className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                  isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                }`}
                required
              />
            </div>

            {/* Proposed Solution */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Proposed Solution *
              </label>
              <textarea
                name="proposedSolution"
                rows={4}
                value={formData.proposedSolution}
                onChange={handleChange}
                placeholder="Describe your technical methodology, system design, and expected impact..."
                disabled={isSubmissionBlocked}
                className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                  isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                }`}
                required
              />
            </div>

            {/* Tech Stack */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Technologies / Components Used
              </label>
              <div className="relative">
                <Code className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="techStack"
                  value={formData.techStack}
                  onChange={handleChange}
                  placeholder="e.g. Python, TensorFlow, ESP32, React (comma separated)"
                  disabled={isSubmissionBlocked}
                  className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                    isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                  }`}
                />
              </div>
            </div>

            {/* URL Inputs — Hidden for Hardware */}
            {formData.projectType !== 'hardware' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    GitHub Repository URL
                  </label>
                  <div className="relative">
                    <Github className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="url"
                      name="githubUrl"
                      value={formData.githubUrl}
                      onChange={handleChange}
                      placeholder="https://github.com/username/repo"
                      disabled={isSubmissionBlocked}
                      className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                        isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Live Demo URL
                  </label>
                  <div className="relative">
                    <ExternalLink className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="url"
                      name="demoUrl"
                      value={formData.demoUrl}
                      onChange={handleChange}
                      placeholder="https://your-demo-app.com"
                      disabled={isSubmissionBlocked}
                      className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm ${
                        isSubmissionBlocked ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
                      }`}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
              <Link to={`/join/${slug}/workspace`}>
                <Button type="button" variant="ghost">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" variant="primary" isLoading={submitting} disabled={isSubmissionBlocked} icon={Save}>
                Save Project Submission
              </Button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};
