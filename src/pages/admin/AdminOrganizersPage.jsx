import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { TableCard } from '../../components/admin/TableCard';
import { SearchBar } from '../../components/admin/SearchBar';
import { LoadingState } from '../../components/admin/LoadingState';
import { EmptyState } from '../../components/admin/EmptyState';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { getAllOrganizers } from '../../services/adminService';
import { formatDate, getEventStatus } from '../../utils/formatters';
import {
  Building2,
  Users,
  Trophy,
  FileText,
  Mail,
  Calendar,
  X,
  ExternalLink,
  Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminOrganizersPage = () => {
  const [organizers, setOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedOrganizer, setSelectedOrganizer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllOrganizers();
      setOrganizers(data);
    } catch (err) {
      console.error('[SUPER ADMIN] Error loading organizers:', err);
      toast.error('Unable to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered & Searched Data
  const filteredOrganizers = useMemo(() => {
    return organizers.filter(org => {
      return (
        (org.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
        (org.organizationName || '').toLowerCase().includes(search.toLowerCase()) ||
        (org.email || '').toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [organizers, search]);

  const totalPages = Math.ceil(filteredOrganizers.length / pageSize) || 1;
  const paginatedOrganizers = filteredOrganizers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <AdminLayout title="Organizer & Tenant Directory">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Registered Event Organizers ({filteredOrganizers.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor organizer accounts, hosted competitions, and builder engagement.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by name, organization, email..."
          />
        </div>
      </div>

      {/* Table Card */}
      <TableCard
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredOrganizers.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      >
        {loading ? (
          <LoadingState rows={6} columns={6} />
        ) : filteredOrganizers.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No Organizers Found"
            description={
              search
                ? `No organizers matched your search "${search}".`
                : 'No organizers are currently registered on the platform.'
            }
          />
        ) : (
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] text-slate-700 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="px-5 py-4">Organizer</th>
                <th className="px-5 py-4">Organization</th>
                <th className="px-5 py-4 text-center">Events</th>
                <th className="px-5 py-4 text-center">Participants</th>
                <th className="px-5 py-4">Registered</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedOrganizers.map((org) => (
                <tr
                  key={org.id}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  onClick={() => setSelectedOrganizer(org)}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-700 shrink-0">
                        {org.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-900 text-sm">{org.fullName}</p>
                        <p className="text-slate-400 text-xs">{org.email || 'No email registered'}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {org.organizationName}
                  </td>

                  <td className="px-5 py-4 text-center font-mono font-bold text-slate-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs">
                      {org.eventCount}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center font-mono font-bold text-slate-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">
                      {org.participantCount}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-500 font-mono text-[11px]">
                    {formatDate(org.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSelectedOrganizer(org)}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-blue-600 hover:text-blue-700 text-xs font-bold transition-all shadow-xs"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableCard>

      {/* Organizer Detail Modal */}
      {selectedOrganizer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-lg text-blue-700">
                  {selectedOrganizer.fullName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-tight">
                    {selectedOrganizer.fullName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedOrganizer.organizationName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrganizer(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center space-x-3">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <div className="truncate">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Email</span>
                  <span className="font-semibold text-slate-800 truncate block">
                    {selectedOrganizer.email || 'N/A'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Registered Date</span>
                  <span className="font-semibold text-slate-800">
                    {formatDate(selectedOrganizer.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-100 text-center">
                <Trophy className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <p className="text-[10px] font-bold text-blue-600 uppercase">Total Events</p>
                <p className="text-xl font-black text-blue-900 mt-0.5 font-mono">
                  {selectedOrganizer.eventCount}
                </p>
              </div>

              <div className="p-3.5 bg-purple-50/60 rounded-2xl border border-purple-100 text-center">
                <Users className="w-4 h-4 text-purple-600 mx-auto mb-1" />
                <p className="text-[10px] font-bold text-purple-600 uppercase">Participants</p>
                <p className="text-xl font-black text-purple-900 mt-0.5 font-mono">
                  {selectedOrganizer.participantCount}
                </p>
              </div>

              <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100 text-center">
                <FileText className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <p className="text-[10px] font-bold text-emerald-600 uppercase">Submissions</p>
                <p className="text-xl font-black text-emerald-900 mt-0.5 font-mono">
                  {selectedOrganizer.submissionCount}
                </p>
              </div>
            </div>

            {/* Competitions Hosted */}
            <div>
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-3">
                Events Created ({selectedOrganizer.competitions?.length || 0})
              </h4>

              {(!selectedOrganizer.competitions || selectedOrganizer.competitions.length === 0) ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-400 font-medium">
                  This organizer has not created any competitions yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedOrganizer.competitions.map((comp) => {
                    const status = getEventStatus(comp);
                    return (
                      <div
                        key={comp.id}
                        className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between text-xs hover:bg-slate-100/70 transition-colors"
                      >
                        <div className="space-y-0.5 max-w-[280px]">
                          <p className="font-bold text-slate-900 truncate">{comp.title}</p>
                          <p className="text-[11px] text-slate-500 font-medium">{formatDate(comp.event_date)}</p>
                        </div>

                        <div className="flex items-center space-x-2.5">
                          <StatusBadge status={status} size="xs" />
                          {comp.slug && (
                            <Link
                              to={`/join/${comp.slug}`}
                              target="_blank"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="View Public Event Page"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
