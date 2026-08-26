import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { TableCard } from '../../components/admin/TableCard';
import { SearchBar } from '../../components/admin/SearchBar';
import { FilterDropdown } from '../../components/admin/FilterDropdown';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { LoadingState } from '../../components/admin/LoadingState';
import { EmptyState } from '../../components/admin/EmptyState';
import { getAllParticipants } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import {
  Users,
  Trophy,
  FileText,
  Mail,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Github,
  Globe,
  Sparkles,
  Award,
  X,
  Eye,
  Calendar,
  Building2
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminParticipantsPage = () => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [submissionFilter, setSubmissionFilter] = useState('ALL');
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllParticipants();
      setParticipants(data);
    } catch (err) {
      console.error('[SUPER ADMIN] Error loading participants:', err);
      toast.error('Unable to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredParticipants = useMemo(() => {
    return participants.filter(p => {
      const matchSearch =
        (p.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.email || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.teamName || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.competitionTitle || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.college || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.organizerName || '').toLowerCase().includes(search.toLowerCase());

      const matchSubmission =
        submissionFilter === 'ALL' ||
        (submissionFilter === 'SUBMITTED' && p.hasSubmitted) ||
        (submissionFilter === 'NOT_SUBMITTED' && !p.hasSubmitted);

      return matchSearch && matchSubmission;
    });
  }, [participants, search, submissionFilter]);

  const totalPages = Math.ceil(filteredParticipants.length / pageSize) || 1;
  const paginatedParticipants = filteredParticipants.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <AdminLayout title="Global Participant Registry">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Registered Participants ({filteredParticipants.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cross-event participant explorer, team allocations, and submission statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search name, email, event, college..."
          />
          <FilterDropdown
            value={submissionFilter}
            onChange={(val) => {
              setSubmissionFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Participants' },
              { value: 'SUBMITTED', label: 'Submitted' },
              { value: 'NOT_SUBMITTED', label: 'Not Submitted' }
            ]}
          />
        </div>
      </div>

      <TableCard
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredParticipants.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      >
        {loading ? (
          <LoadingState rows={6} columns={7} />
        ) : filteredParticipants.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Participants Found"
            description={
              search
                ? `No participants matched your search "${search}".`
                : 'No participants have registered for any competition yet.'
            }
          />
        ) : (
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] text-slate-700 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Team</th>
                <th className="px-5 py-4">College</th>
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Organizer</th>
                <th className="px-5 py-4 text-center">Submission Status</th>
                <th className="px-5 py-4 text-center">Final Score</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedParticipants.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  onClick={() => setSelectedParticipant(p)}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center font-bold text-purple-700 shrink-0">
                        {p.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-900 text-sm">{p.fullName}</p>
                        <p className="text-slate-400 text-[11px]">{p.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {p.teamName}
                  </td>

                  <td className="px-5 py-4 text-slate-600 truncate max-w-[140px]">
                    {p.college}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-900 truncate max-w-[150px]">{p.competitionTitle}</p>
                    <p className="text-[10px] text-slate-400 font-mono">/join/{p.competitionSlug}</p>
                  </td>

                  <td className="px-5 py-4 text-slate-700 font-medium truncate max-w-[120px]">
                    {p.organizerName}
                  </td>

                  <td className="px-5 py-4 text-center">
                    {p.hasSubmitted ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Submitted
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-xs font-bold border border-slate-200">
                        Not Submitted
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-center font-mono font-black text-slate-900">
                    {p.hasSubmitted ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-xs">
                        {p.finalScore}
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal text-xs">—</span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSelectedParticipant(p)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-blue-600 hover:text-blue-700 font-bold text-xs transition-colors shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Profile</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableCard>

      {/* Participant Profile Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center font-black text-lg text-purple-700">
                  {selectedParticipant.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-tight">
                    {selectedParticipant.fullName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Team: <strong className="text-slate-800">{selectedParticipant.teamName}</strong> • {selectedParticipant.college}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Event & Organizer Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Registered Event</span>
                <p className="font-bold text-slate-900">{selectedParticipant.competitionTitle}</p>
                <p className="text-[11px] text-slate-500">Host: {selectedParticipant.organizerName}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Contact & Date</span>
                <p className="font-bold text-slate-900 truncate">{selectedParticipant.email}</p>
                <p className="text-[11px] text-slate-500">Registered: {formatDate(selectedParticipant.createdAt)}</p>
              </div>
            </div>

            {/* Submission Section */}
            <div>
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-3">
                Project Submission
              </h4>

              {!selectedParticipant.submission ? (
                <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400 font-medium">
                  This participant has not submitted a project yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Scores Grid */}
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 bg-cyan-50/60 rounded-2xl border border-cyan-100">
                      <p className="text-[10px] font-bold text-cyan-700 uppercase">AI Similarity</p>
                      <p className="text-lg font-black text-cyan-900 mt-0.5 font-mono">
                        {selectedParticipant.submission.similarityPercentage}
                      </p>
                    </div>

                    <div className="p-3 bg-purple-50/60 rounded-2xl border border-purple-100">
                      <p className="text-[10px] font-bold text-purple-700 uppercase">AI Score</p>
                      <p className="text-lg font-black text-purple-900 mt-0.5 font-mono">
                        {selectedParticipant.submission.aiScore}
                      </p>
                    </div>

                    <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                      <p className="text-[10px] font-bold text-emerald-700 uppercase">Final Score</p>
                      <p className="text-lg font-black text-emerald-900 mt-0.5 font-mono">
                        {selectedParticipant.submission.finalScore}
                      </p>
                    </div>
                  </div>

                  {/* Project Details */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2.5 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Project Title</span>
                      <p className="font-extrabold text-slate-900 text-sm">{selectedParticipant.submission.project_title}</p>
                    </div>

                    {selectedParticipant.submission.problem_statement && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Problem Statement</span>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">{selectedParticipant.submission.problem_statement}</p>
                      </div>
                    )}

                    {selectedParticipant.submission.proposed_solution && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Proposed Solution</span>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">{selectedParticipant.submission.proposed_solution}</p>
                      </div>
                    )}

                    {/* Files & Links */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60">
                      {selectedParticipant.submission.github_url && (
                        <a
                          href={selectedParticipant.submission.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>GitHub Repo</span>
                        </a>
                      )}
                      {selectedParticipant.submission.demo_url && (
                        <a
                          href={selectedParticipant.submission.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                      <span className="text-[11px] text-slate-400 ml-auto font-mono">
                        Submitted: {formatDate(selectedParticipant.submission.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
