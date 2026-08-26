import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { LoadingState } from '../../components/admin/LoadingState';
import { getPlatformAnalytics } from '../../services/adminService';
import {
  BarChart3,
  TrendingUp,
  Users,
  Trophy,
  Sparkles,
  Building,
  Layers,
  ShieldCheck,
  ShieldAlert,
  Activity
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        const data = await getPlatformAnalytics();
        setAnalytics(data);
      } catch (err) {
        console.error('[SUPER ADMIN] Error loading analytics:', err);
        toast.error('Failed to load analytics engine');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Platform Telemetry & Analytics">
        <LoadingState rows={8} columns={4} />
      </AdminLayout>
    );
  }

  const maxMonthEvent = Math.max(...(analytics?.monthlyEvents?.map(m => m.count) || [1]), 1);
  const maxMonthPart = Math.max(...(analytics?.monthlyParticipants?.map(m => m.count) || [1]), 1);
  const totalSubmissionsType = (analytics?.submissionTypes || []).reduce((acc, curr) => acc + curr.count, 0) || 1;

  return (
    <AdminLayout title="Platform Telemetry & Intelligence">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Enterprise Growth & Analytics Telemetry
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cross-tenant platform telemetry, registration velocity, AI accuracy index, and submission distribution.
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-xs font-bold text-blue-700">
          <Activity className="w-3.5 h-3.5" />
          <span>Telemetry Stream Active</span>
        </div>
      </div>

      {/* Grid of Analytics Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Chart 1: Competitions Velocity (Last 6 Months) */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Events Created per Month</h3>
                <p className="text-xs text-slate-500 font-medium">Monthly competition creation velocity</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-xl">
              6-Month Window
            </span>
          </div>

          {/* Responsive SVG Bar Chart */}
          <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 px-2">
            {(analytics?.monthlyEvents || []).map((item, idx) => {
              const heightPercent = Math.max((item.count / maxMonthEvent) * 100, 12);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[11px] font-mono font-bold text-slate-600 group-hover:text-blue-600 transition-colors">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[48px] bg-slate-100 rounded-xl overflow-hidden h-36 flex items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-blue-600 to-cyan-500 rounded-xl group-hover:from-blue-700 group-hover:to-cyan-600 transition-all duration-300 shadow-xs"
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 mt-1">{item.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Participant Growth Curve (Last 6 Months) */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shadow-sm">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Participant Registrations</h3>
                <p className="text-xs text-slate-500 font-medium">New student & builder sign-ups</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-xl">
              Registration Trend
            </span>
          </div>

          {/* Bar Chart for Participants */}
          <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 px-2">
            {(analytics?.monthlyParticipants || []).map((item, idx) => {
              const heightPercent = Math.max((item.count / maxMonthPart) * 100, 12);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[11px] font-mono font-bold text-slate-600 group-hover:text-purple-600 transition-colors">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[48px] bg-slate-100 rounded-xl overflow-hidden h-36 flex items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-purple-600 to-indigo-500 rounded-xl group-hover:from-purple-700 group-hover:to-indigo-600 transition-all duration-300 shadow-xs"
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 mt-1">{item.month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Project Types Breakdown & AI Risk Distribution & Top Colleges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Project Types Breakdown */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Project Categories</h3>
              <p className="text-xs text-slate-500 font-medium">Software vs Hardware vs Hybrid</p>
            </div>
          </div>

          <div className="space-y-4">
            {(analytics?.submissionTypes || []).map((item, idx) => {
              const pct = Math.round((item.count / totalSubmissionsType) * 100);
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">{item.type}</span>
                    <span className="font-mono text-slate-900">{item.count} projects ({pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                      className="h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Similarity & Plagiarism Risk Index */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">AI Similarity Risk Index</h3>
              <p className="text-xs text-slate-500 font-medium">Cross-competition semantic overlap</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Low Similarity (&lt; 40%)
              </span>
              <span className="font-mono font-extrabold text-emerald-700">
                {analytics?.aiRiskDistribution?.lowRisk || 0}
              </span>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs">
              <span className="font-bold text-amber-800 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-amber-600" /> Moderate (40% - 69%)
              </span>
              <span className="font-mono font-extrabold text-amber-700">
                {analytics?.aiRiskDistribution?.moderateRisk || 0}
              </span>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-xs">
              <span className="font-bold text-rose-800 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" /> High Similarity (≥ 70%)
              </span>
              <span className="font-mono font-extrabold text-rose-700">
                {analytics?.aiRiskDistribution?.highRisk || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Top Colleges / Organizations */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Top Organizations</h3>
              <p className="text-xs text-slate-500 font-medium">Most active institutional tenants</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {(analytics?.topOrganizations || []).map((org, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-800"
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className="w-5 h-5 rounded-lg bg-white border border-slate-200 font-mono font-bold text-slate-500 flex items-center justify-center text-[10px] shrink-0">
                    {idx + 1}
                  </span>
                  <span className="truncate">{org.name}</span>
                </div>
                <span className="font-mono font-bold text-blue-600 shrink-0 ml-2">
                  {org.count} events
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
