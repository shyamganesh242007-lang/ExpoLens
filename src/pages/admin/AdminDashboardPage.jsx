import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DashboardCard } from '../../components/admin/DashboardCard';
import { LoadingState } from '../../components/admin/LoadingState';
import { getPlatformStats, getAllOrganizers } from '../../services/adminService';
import {
  Building2,
  Trophy,
  Activity,
  Calendar,
  Users,
  Layers,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  BarChart3
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [topOrganizers, setTopOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showChart, setShowChart] = useState(false);

  useEffect(() => {
    const loadRealData = async () => {
      try {
        setLoading(true);
        const [statsData, organizersData] = await Promise.all([
          getPlatformStats(),
          getAllOrganizers()
        ]);

        setStats(statsData);

        // Rank organizers by participant count descending
        const sortedOrganizers = [...organizersData].sort(
          (a, b) => (b.participantCount || 0) - (a.participantCount || 0)
        );
        setTopOrganizers(sortedOrganizers);
      } catch (err) {
        console.error('[SUPER ADMIN] Error loading dashboard data:', err);
        toast.error('Unable to load data.');
      } finally {
        setLoading(false);
      }
    };

    loadRealData();
  }, []);

  const maxParticipantCount = Math.max(
    ...(topOrganizers?.map(o => o.participantCount) || [1]),
    1
  );

  return (
    <AdminLayout title="Live Platform Telemetry">
      {/* Header Overview Banner */}
      <div className="mb-8 p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white shadow-xl shadow-blue-500/10 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-1.5 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live Platform Telemetry</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Super Admin Console
          </h2>
          <p className="text-white/80 text-xs sm:text-sm max-w-xl leading-relaxed">
            Real-time analytics across all multi-tenant organizers, active competitions, participant enrollments, and project submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <Link to="/admin/organizers">
            <button className="px-4 py-2.5 rounded-2xl bg-white text-blue-700 hover:bg-white/90 font-bold text-xs shadow-md transition-all flex items-center gap-1.5">
              <span>View Organizers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Link>
          <Link to="/admin/events">
            <button className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-xs backdrop-blur-md transition-all">
              Manage Events
            </button>
          </Link>
        </div>
      </div>

      {/* Row 1 & 2: Platform Metrics */}
      <div className="mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
            Platform Metrics
          </h3>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Synchronized
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-3xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <DashboardCard
              title="Organizers"
              value={stats?.totalOrganizers ?? 0}
              subtitle="Registered event organizers"
              icon={Building2}
              color="blue"
            />
            <DashboardCard
              title="Participants"
              value={stats?.totalParticipants ?? 0}
              subtitle="Enrolled student builders"
              icon={Users}
              color="purple"
            />
            <DashboardCard
              title="Events"
              value={stats?.totalEvents ?? 0}
              subtitle="Total competitions created"
              icon={Trophy}
              color="cyan"
            />
            <DashboardCard
              title="Unique Projects"
              value={stats?.uniqueProjects ?? 0}
              subtitle="Distinct project repositories"
              icon={Layers}
              color="emerald"
            />
          </div>
        )}
      </div>

      {/* Event Status Summary */}
      <div className="mb-8 space-y-4">
        <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
          Event Status Summary
        </h3>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 bg-white rounded-3xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <DashboardCard
              title="Upcoming Events"
              value={stats?.upcomingEvents ?? 0}
              subtitle="Future competitions"
              icon={Calendar}
              color="cyan"
            />
            <DashboardCard
              title="Ongoing Events"
              value={stats?.ongoingEvents ?? 0}
              subtitle="Active today"
              icon={Activity}
              color="blue"
            />
            <DashboardCard
              title="Completed Events"
              value={stats?.completedEvents ?? 0}
              subtitle="Finished competitions"
              icon={CheckCircle2}
              color="emerald"
            />
          </div>
        )}
      </div>

      {/* Single Top Organizers Section (Table Default + Expandable Bar Chart) */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm mb-8">
        {/* Header with Title, View All Link, and Collapsible Chevron Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                Top Organizers
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ranked by student participant volume and competition activity
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 self-end sm:self-auto">
            <Link
              to="/admin/organizers"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setShowChart(prev => !prev)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-xs"
              title={showChart ? 'Collapse Chart View' : 'Expand Chart View'}
            >
              <BarChart3 className="w-3.5 h-3.5 text-slate-500" />
              <span>{showChart ? 'Hide Chart' : 'Visual Chart'}</span>
              {showChart ? (
                <ChevronUp className="w-3.5 h-3.5 transition-transform duration-300" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-300" />
              )}
            </button>
          </div>
        </div>

        {/* Table View (Always Visible) */}
        {loading ? (
          <div className="pt-4">
            <LoadingState rows={4} columns={5} />
          </div>
        ) : topOrganizers.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs font-semibold">
            No registered organizers found in database.
          </div>
        ) : (
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="text-[11px] text-slate-400 uppercase font-bold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-3 text-center w-12">Rank</th>
                  <th className="py-3 px-3">Organizer</th>
                  <th className="py-3 px-3 text-center">Events</th>
                  <th className="py-3 px-3 text-center">Participants</th>
                  <th className="py-3 px-3 text-right">Submissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {topOrganizers.map((org, idx) => (
                  <tr key={org.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg font-mono font-bold text-xs ${
                        idx === 0
                          ? 'bg-amber-100 text-amber-800'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-700'
                          : idx === 2
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {idx + 1}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{org.fullName}</p>
                        <p className="text-[11px] text-slate-400">{org.organizationName}</p>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-xs">
                        {org.eventCount}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs">
                        {org.participantCount}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs">
                        {org.submissionCount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Collapsible Bar Chart View (Smooth Animation) */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            showChart ? 'max-h-96 opacity-100 mt-6 pt-6 border-t border-slate-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              <span>Participant Distribution Breakdown</span>
            </h4>
            <span className="text-[10px] font-mono text-slate-400 font-bold">Relative Scale</span>
          </div>

          <div className="space-y-3 pt-1">
            {topOrganizers.map((org) => {
              const pct = Math.max(
                ((org.participantCount || 0) / maxParticipantCount) * 100,
                8
              );
              return (
                <div key={org.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800 truncate">{org.fullName} ({org.organizationName})</span>
                    <span className="font-mono text-purple-700 font-bold ml-2">
                      {org.participantCount} builders
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-500 h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
