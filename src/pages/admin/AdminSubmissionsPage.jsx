import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { TableCard } from '../../components/admin/TableCard';
import { SearchBar } from '../../components/admin/SearchBar';
import { FilterDropdown } from '../../components/admin/FilterDropdown';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { LoadingState } from '../../components/admin/LoadingState';
import { EmptyState } from '../../components/admin/EmptyState';
import { getAllSubmissions } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import {
  FileText,
  Users,
  Trophy,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Award,
  Calendar,
  X,
  Eye,
  Github,
  Globe,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminSubmissionsPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllSubmissions();
      setSubmissions(data);
    } catch (err) {
      console.error('[SUPER ADMIN] Error loading submissions:', err);
      toast.error('Unable to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(sub => {
      const matchSearch =
        (sub.projectTitle || '').toLowerCase().includes(search.toLowerCase()) ||
        (sub.participantName || '').toLowerCase().includes(search.toLowerCase()) ||
        (sub.competitionTitle || '').toLowerCase().includes(search.toLowerCase()) ||
        (sub.organizerName || '').toLowerCase().includes(search.toLowerCase()) ||
        (sub.teamName || '').toLowerCase().includes(search.toLowerCase());

      const matchRisk =
        riskFilter === 'ALL' ||
        (riskFilter === 'HIGH' && sub.riskLevel === 'high') ||
        (riskFilter === 'MODERATE' && sub.riskLevel === 'moderate') ||
        (riskFilter === 'LOW' && sub.riskLevel === 'low');

      return matchSearch && matchRisk;
    });
  }, [submissions, search, riskFilter]);

  const totalPages = Math.ceil(filteredSubmissions.length / pageSize) || 1;
  const paginatedSubmissions = filteredSubmissions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <AdminLayout title="Global Submission Registry & AI Audits">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            All Project Submissions ({filteredSubmissions.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time project database, conceptual similarity scores, and judge evaluation audits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search project, author, event, host..."
          />
          <FilterDropdown
            value={riskFilter}
            onChange={(val) => {
              setRiskFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All AI Risk Levels' },
              { value: 'LOW', label: 'Low Similarity (Original)' },
              { value: 'MODERATE', label: 'Moderate Similarity' },
              { value: 'HIGH', label: 'High Similarity Flag' }
            ]}
          />
        </div>
      </div>

      <TableCard
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredSubmissions.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      >
        {loading ? (
          <LoadingState rows={6} columns={8} />
        ) : filteredSubmissions.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No Submissions Found"
            description={
              search
                ? `No submissions matched your search "${search}".`
                : 'No project submissions have been uploaded to the platform yet.'
            }
          />
        ) : (
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] text-slate-700 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="px-5 py-4">Project Title</th>
                <th className="px-5 py-4">Participant</th>
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Organizer</th>
                <th className="px-5 py-4">Submitted Date</th>
                <th className="px-5 py-4 text-center">AI Similarity</th>
                <th className="px-5 py-4 text-center">Judge Score</th>
                <th className="px-5 py-4 text-center">Final Score</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedSubmissions.map((sub) => (
                <tr
                  key={sub.id}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  onClick={() => setSelectedSubmission(sub)}
                >
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-extrabold text-slate-900 text-sm truncate max-w-[180px]">{sub.projectTitle}</p>
                      <span className="inline-block px-1.5 py-0.5 mt-0.5 rounded bg-slate-100 text-[10px] text-slate-600 font-semibold uppercase">
                        {sub.projectType}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-800">{sub.participantName}</p>
                    <p className="text-[10px] text-slate-400">{sub.teamName || sub.participantEmail}</p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-900 truncate max-w-[140px]">{sub.competitionTitle}</p>
                  </td>

                  <td className="px-5 py-4 text-slate-700 font-medium truncate max-w-[120px]">
                    {sub.organizerName}
                  </td>

                  <td className="px-5 py-4 text-slate-500 font-mono text-[11px]">
                    {formatDate(sub.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-center font-mono font-bold">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs ${
                      sub.riskLevel === 'high'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : sub.riskLevel === 'moderate'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {sub.similarityPercentage}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center font-mono font-bold text-slate-900">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs">
                      {sub.judgeTotal}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center font-mono font-black text-slate-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-xs">
                      {sub.finalScore}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSelectedSubmission(sub)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-blue-600 hover:text-blue-700 font-bold text-xs transition-colors shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableCard>

      {/* Submission Audit Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px] uppercase">
                    {selectedSubmission.projectType}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">ID: {selectedSubmission.id.slice(0, 8)}...</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">
                  {selectedSubmission.projectTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Author: <strong className="text-slate-800">{selectedSubmission.participantName}</strong> • Event: <strong className="text-slate-800">{selectedSubmission.competitionTitle}</strong> (Host: {selectedSubmission.organizerName})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score & AI Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 mb-6 text-center">
              <div className="p-3.5 bg-cyan-50/60 rounded-2xl border border-cyan-100">
                <p className="text-[10px] font-bold text-cyan-700 uppercase">AI Similarity</p>
                <p className="text-2xl font-black text-cyan-900 mt-0.5 font-mono">
                  {selectedSubmission.similarityPercentage}
                </p>
                <span className="text-[10px] font-semibold text-cyan-600 block mt-0.5 capitalize">
                  {selectedSubmission.riskLevel} Risk
                </span>
              </div>

              <div className="p-3.5 bg-purple-50/60 rounded-2xl border border-purple-100">
                <p className="text-[10px] font-bold text-purple-700 uppercase">AI Suggested Score</p>
                <p className="text-2xl font-black text-purple-900 mt-0.5 font-mono">
                  {selectedSubmission.aiSuggestedTotal}
                </p>
                <span className="text-[10px] font-semibold text-purple-600 block mt-0.5">
                  Out of 100
                </span>
              </div>

              <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <p className="text-[10px] font-bold text-emerald-700 uppercase">Final Score</p>
                <p className="text-2xl font-black text-emerald-900 mt-0.5 font-mono">
                  {selectedSubmission.finalScore}
                </p>
                <span className="text-[10px] font-semibold text-emerald-600 block mt-0.5">
                  Verified Audit
                </span>
              </div>
            </div>

            {/* Project Problem & Solution */}
            <div className="space-y-4 mb-6 text-xs">
              {selectedSubmission.problemStatement && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Problem Statement</span>
                  <p className="text-slate-700 leading-relaxed">{selectedSubmission.problemStatement}</p>
                </div>
              )}

              {selectedSubmission.proposedSolution && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Proposed Solution</span>
                  <p className="text-slate-700 leading-relaxed">{selectedSubmission.proposedSolution}</p>
                </div>
              )}

              {selectedSubmission.techStack && selectedSubmission.techStack.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Tech Stack:</span>
                  {selectedSubmission.techStack.map((tech, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[11px]">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* AI Summary / Evaluation Report */}
            {selectedSubmission.aiAnalysis?.ai_summary && (
              <div className="p-4 bg-blue-50/40 rounded-2xl border border-blue-100 mb-6 space-y-1 text-xs">
                <span className="text-[10px] font-bold text-blue-700 uppercase flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> AI Engine Analysis
                </span>
                <p className="text-slate-700 leading-relaxed">
                  {selectedSubmission.aiAnalysis.ai_summary}
                </p>
              </div>
            )}

            {/* Submitted Repository & Links */}
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
              {selectedSubmission.githubUrl && (
                <a
                  href={selectedSubmission.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-2xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors shadow-sm"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub Repository</span>
                </a>
              )}
              {selectedSubmission.demoUrl && (
                <a
                  href={selectedSubmission.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-2xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <Globe className="w-4 h-4" />
                  <span>Live Demo Preview</span>
                </a>
              )}
              <span className="text-[11px] text-slate-400 ml-auto font-mono">
                Submitted: {formatDate(selectedSubmission.createdAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
