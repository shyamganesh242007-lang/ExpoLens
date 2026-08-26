import React, { useState, useEffect, useMemo } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { TableCard } from '../../components/admin/TableCard';
import { SearchBar } from '../../components/admin/SearchBar';
import { FilterDropdown } from '../../components/admin/FilterDropdown';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { LoadingState } from '../../components/admin/LoadingState';
import { EmptyState } from '../../components/admin/EmptyState';
import { getAllJudges } from '../../services/adminService';
import {
  Scale,
  Trophy,
  Award,
  CheckCircle,
  X,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminJudgesPage = () => {
  const [judges, setJudges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedJudge, setSelectedJudge] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getAllJudges();
      setJudges(data);
    } catch (err) {
      console.error('[SUPER ADMIN] Error loading judges:', err);
      toast.error('Failed to load judge roster');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredJudges = useMemo(() => {
    return judges.filter(j => {
      return (
        j.name.toLowerCase().includes(search.toLowerCase()) ||
        j.email.toLowerCase().includes(search.toLowerCase()) ||
        j.organization.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [judges, search]);

  const totalPages = Math.ceil(filteredJudges.length / pageSize) || 1;
  const paginatedJudges = filteredJudges.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <AdminLayout title="Judge & Evaluator Workload Directory">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Assigned Judges & Evaluators ({filteredJudges.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor evaluation velocity, assigned competitions, and scoring completion.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search judges, email, organization..."
          />
        </div>
      </div>

      <TableCard
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredJudges.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      >
        {loading ? (
          <LoadingState rows={5} columns={5} />
        ) : filteredJudges.length === 0 ? (
          <EmptyState
            icon={Scale}
            title="No Judges Found"
            description={
              search
                ? `No judges matched your search "${search}".`
                : 'No evaluators are assigned to any competitions currently.'
            }
          />
        ) : (
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] text-slate-700 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Judge Name</th>
                <th className="px-6 py-4">Affiliation / Organization</th>
                <th className="px-6 py-4 text-center">Assigned Events</th>
                <th className="px-6 py-4 text-center">Evaluations Completed</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedJudges.map((j) => (
                <tr
                  key={j.id}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  onClick={() => setSelectedJudge(j)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center font-bold text-amber-700 shrink-0">
                        {j.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-900 text-sm">{j.name}</p>
                        <p className="text-slate-400 text-xs">{j.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {j.organization}
                  </td>

                  <td className="px-6 py-4 text-center font-mono font-bold text-slate-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs">
                      {j.assignedEvents}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center font-mono font-bold text-slate-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs">
                      {j.evaluationsCompleted}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={j.status} size="xs" />
                  </td>

                  <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSelectedJudge(j)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-blue-600 hover:text-blue-700 text-xs font-bold transition-all shadow-xs"
                    >
                      View Assignments
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableCard>

      {/* Judge Detail Modal */}
      {selectedJudge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700 font-extrabold shadow-sm">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{selectedJudge.name}</h3>
                  <p className="text-xs text-slate-500">{selectedJudge.organization} • {selectedJudge.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJudge(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-6">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                Assigned Competitions ({selectedJudge.competitions?.length || 0})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedJudge.competitions?.map(comp => (
                  <div key={comp.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-900">{comp.title}</span>
                    <StatusBadge status={comp.status} size="xs" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedJudge(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
