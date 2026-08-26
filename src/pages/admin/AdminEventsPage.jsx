import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { TableCard } from '../../components/admin/TableCard';
import { SearchBar } from '../../components/admin/SearchBar';
import { FilterDropdown } from '../../components/admin/FilterDropdown';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { LoadingState } from '../../components/admin/LoadingState';
import { EmptyState } from '../../components/admin/EmptyState';
import { getAllCompetitions } from '../../services/adminService';
import { formatDate, getEventStatus } from '../../utils/formatters';
import {
  Trophy,
  ExternalLink,
  Users,
  FileText,
  Calendar,
  Building2,
  Eye,
  CheckCircle2,
  Clock,
  X,
  Layers,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminEventsPage = () => {
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllCompetitions();
      setCompetitions(data);
    } catch (err) {
      console.error('[SUPER ADMIN] Error loading competitions:', err);
      toast.error('Unable to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter & Search
  const filteredEvents = useMemo(() => {
    return competitions.filter(comp => {
      const currentStatus = getEventStatus(comp);

      const matchSearch =
        (comp.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (comp.organizerName || '').toLowerCase().includes(search.toLowerCase()) ||
        (comp.organizationName || '').toLowerCase().includes(search.toLowerCase()) ||
        (comp.slug || '').toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ONGOING' && currentStatus === 'Ongoing') ||
        (statusFilter === 'UPCOMING' && currentStatus === 'Upcoming') ||
        (statusFilter === 'COMPLETED' && currentStatus === 'Completed');

      return matchSearch && matchStatus;
    });
  }, [competitions, search, statusFilter]);

  const totalPages = Math.ceil(filteredEvents.length / pageSize) || 1;
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <AdminLayout title="Global Competition Registry">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            All Competitions ({filteredEvents.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit event schedules, registrations, submission volume, and active statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by event title, organizer, slug..."
          />
          <FilterDropdown
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Event States' },
              { value: 'ONGOING', label: 'Ongoing' },
              { value: 'UPCOMING', label: 'Upcoming' },
              { value: 'COMPLETED', label: 'Completed' }
            ]}
          />
        </div>
      </div>

      <TableCard
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredEvents.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      >
        {loading ? (
          <LoadingState rows={6} columns={6} />
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No Competitions Found"
            description={
              search
                ? `No competitions matched your search "${search}".`
                : 'No competitions currently exist on the platform.'
            }
          />
        ) : (
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] text-slate-700 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Event Name</th>
                <th className="px-6 py-4">Organizer</th>
                <th className="px-6 py-4">Event Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Registrations</th>
                <th className="px-6 py-4 text-center">Submissions</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedEvents.map((comp) => {
                const currentStatus = getEventStatus(comp);
                return (
                  <tr
                    key={comp.id}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    onClick={() => setSelectedEvent(comp)}
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-extrabold text-slate-900 text-sm">{comp.title}</p>
                        <p className="text-[11px] text-slate-400 font-mono">/join/{comp.slug}</p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{comp.organizerName}</p>
                      <p className="text-[11px] text-slate-400">{comp.organizationName}</p>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-700">
                      {formatDate(comp.event_date)}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={currentStatus} size="xs" />
                    </td>

                    <td className="px-6 py-4 text-center font-mono font-bold text-slate-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">
                        {comp.participantCount}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center font-mono font-bold text-slate-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs">
                        {comp.submissionCount}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(comp)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-blue-600 hover:text-blue-700 font-bold text-xs transition-colors shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        <Link
                          to={`/join/${comp.slug}`}
                          target="_blank"
                          className="inline-flex items-center space-x-1 p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-700 text-xs transition-colors shadow-xs"
                          title="Open Public Join Page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </TableCard>

      {/* Event Details Inspection Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <StatusBadge status={getEventStatus(selectedEvent)} size="xs" />
                  <span className="text-xs text-slate-400 font-mono">/join/{selectedEvent.slug}</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">
                  {selectedEvent.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Hosted by <strong className="text-slate-800">{selectedEvent.organizerName}</strong> ({selectedEvent.organizationName})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 text-center">
              <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-100">
                <p className="text-[10px] font-bold text-blue-600 uppercase">Participants</p>
                <p className="text-lg font-black text-blue-900 mt-0.5 font-mono">
                  {selectedEvent.participantCount}
                </p>
              </div>
              <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <p className="text-[10px] font-bold text-emerald-600 uppercase">Submitted</p>
                <p className="text-lg font-black text-emerald-900 mt-0.5 font-mono">
                  {selectedEvent.submissionCount}
                </p>
              </div>
              <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-100">
                <p className="text-[10px] font-bold text-amber-600 uppercase">Pending Submissions</p>
                <p className="text-lg font-black text-amber-900 mt-0.5 font-mono">
                  {selectedEvent.pendingCount ?? Math.max(selectedEvent.participantCount - selectedEvent.submissionCount, 0)}
                </p>
              </div>
              <div className="p-3 bg-purple-50/60 rounded-2xl border border-purple-100">
                <p className="text-[10px] font-bold text-purple-600 uppercase">Evaluated Projects</p>
                <p className="text-lg font-black text-purple-900 mt-0.5 font-mono">
                  {selectedEvent.evaluatedCount ?? selectedEvent.submissionCount}
                </p>
              </div>
            </div>

            {/* Event Description & Date */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-6 text-xs text-slate-600 space-y-2">
              <div className="flex items-center justify-between text-slate-700 font-bold">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Event Date: {formatDate(selectedEvent.event_date)}
                </span>
                <Link
                  to={`/join/${selectedEvent.slug}`}
                  target="_blank"
                  className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
                >
                  Join Page <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              {selectedEvent.description && (
                <p className="text-slate-500 leading-relaxed pt-1">
                  {selectedEvent.description}
                </p>
              )}
            </div>

            {/* Registered Participants Roster */}
            <div>
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-3">
                Registered Participants ({selectedEvent.participantsList?.length || selectedEvent.participantCount || 0})
              </h4>

              {(!selectedEvent.participantsList || selectedEvent.participantsList.length === 0) ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400 font-medium">
                  No participants enrolled in this competition yet.
                </div>
              ) : (
                <div className="max-h-56 overflow-y-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold sticky top-0 border-b border-slate-100">
                      <tr>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Team</th>
                        <th className="px-4 py-2.5 text-center">Submission Status</th>
                        <th className="px-4 py-2.5 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {selectedEvent.participantsList.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-2.5">
                            <p className="font-bold text-slate-900">{p.fullName}</p>
                            <p className="text-[10px] text-slate-400">{p.email}</p>
                          </td>
                          <td className="px-4 py-2.5 text-slate-600">{p.teamName}</td>
                          <td className="px-4 py-2.5 text-center">
                            {p.hasSubmitted ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                Submitted
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">
                                Not Submitted
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-slate-900">
                            {p.finalScore}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
