import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button } from '../../components/common/Button';
import { LoadingState } from '../../components/admin/LoadingState';
import { getPlatformSettings, updatePlatformSettings } from '../../services/adminService';
import {
  Settings,
  Sparkles,
  Sliders,
  Bell,
  Save,
  Shield,
  Layers,
  CheckCircle,
  AlertTriangle,
  Mail
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminSettingsPage = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const data = await getPlatformSettings();
        setSettings(data);
      } catch (err) {
        console.error('[SUPER ADMIN] Error loading settings:', err);
        toast.error('Failed to load platform settings');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSaveCategory = async (categoryKey, values) => {
    try {
      setSaving(true);
      const updated = await updatePlatformSettings(categoryKey, values);
      setSettings(updated);
      toast.success('Configuration updated successfully');
    } catch (err) {
      toast.error('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <AdminLayout title="Platform Settings">
        <LoadingState rows={8} columns={2} />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Platform Governance & Engine Configuration">
      <div className="mb-8">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          System Configuration & AI Engine Parameters
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tune platform-wide AI similarity thresholds, competition caps, and enterprise notifications.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Card 1: Platform & Branding */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Platform Identity & Access</h3>
                <p className="text-xs text-slate-500 font-medium">Global platform parameters</p>
              </div>
            </div>

            <div className="space-y-4 text-xs font-medium">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Platform Name
                </label>
                <input
                  type="text"
                  value={settings.platform?.platform_name || 'ExpoLens AI'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platform: { ...settings.platform, platform_name: e.target.value }
                    })
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Support Contact Email
                </label>
                <input
                  type="email"
                  value={settings.platform?.support_email || 'shyamganesh242007@gmail.com'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platform: { ...settings.platform, support_email: e.target.value }
                    })
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <p className="font-bold text-slate-900">Platform Maintenance Mode</p>
                  <p className="text-slate-500 text-[11px]">Restrict public access to maintenance window</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings.platform?.maintenance_mode)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platform: { ...settings.platform, maintenance_mode: e.target.checked }
                    })
                  }
                  className="w-4 h-4 text-blue-600 rounded-md focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
            <Button
              variant="primary"
              size="sm"
              isLoading={saving}
              onClick={() => handleSaveCategory('platform', settings.platform)}
              icon={Save}
            >
              Save Platform Settings
            </Button>
          </div>
        </div>

        {/* Card 2: AI Engine & Similarity */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">AI Evaluation & Similarity Engine</h3>
                <p className="text-xs text-slate-500 font-medium">Plagiarism threshold and scoring parameters</p>
              </div>
            </div>

            <div className="space-y-5 text-xs font-medium">
              <div>
                <div className="flex items-center justify-between mb-1.5 font-bold text-slate-700 uppercase tracking-wider">
                  <span>Plagiarism Similarity Threshold</span>
                  <span className="font-mono text-purple-700 text-sm font-black">
                    {settings.ai_settings?.similarity_threshold || 70}%
                  </span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="95"
                  step="5"
                  value={settings.ai_settings?.similarity_threshold || 70}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai_settings: {
                        ...settings.ai_settings,
                        similarity_threshold: Number(e.target.value)
                      }
                    })
                  }
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Projects matching above this percentage trigger automated High Similarity warnings for judges.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  AI Model Engine
                </label>
                <select
                  value={settings.ai_settings?.model_version || 'Gemini 1.5 Pro / Flash'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai_settings: { ...settings.ai_settings, model_version: e.target.value }
                    })
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 shadow-xs"
                >
                  <option value="Gemini 1.5 Pro / Flash">Google Gemini 1.5 Pro (Recommended)</option>
                  <option value="Gemini 1.5 Flash">Google Gemini 1.5 Flash (Ultra Fast)</option>
                  <option value="Hybrid Dual-Pass">Hybrid Dual-Pass Evaluation Engine</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-between p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100">
                <div>
                  <p className="font-bold text-slate-900">Auto-Analyze Submissions on Ingest</p>
                  <p className="text-slate-500 text-[11px]">Automatically generate AI summary and similarity matrix</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings.ai_settings?.auto_analyze_submissions)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai_settings: {
                        ...settings.ai_settings,
                        auto_analyze_submissions: e.target.checked
                      }
                    })
                  }
                  className="w-4 h-4 text-purple-600 rounded-md focus:ring-purple-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
            <Button
              variant="primary"
              size="sm"
              isLoading={saving}
              onClick={() => handleSaveCategory('ai_settings', settings.ai_settings)}
              icon={Save}
            >
              Save AI Settings
            </Button>
          </div>
        </div>

        {/* Card 3: Competition Limits */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 shadow-sm">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Competition & Tier Caps</h3>
                <p className="text-xs text-slate-500 font-medium">Default quotas for event organizers</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-medium">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Max Participants / Event
                </label>
                <input
                  type="number"
                  value={settings.competition_limits?.max_participants || 500}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      competition_limits: {
                        ...settings.competition_limits,
                        max_participants: Number(e.target.value)
                      }
                    })
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs shadow-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Max Judges / Event
                </label>
                <input
                  type="number"
                  value={settings.competition_limits?.max_judges || 20}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      competition_limits: {
                        ...settings.competition_limits,
                        max_judges: Number(e.target.value)
                      }
                    })
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs shadow-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              isLoading={saving}
              onClick={() => handleSaveCategory('competition_limits', settings.competition_limits)}
              icon={Save}
            >
              Save Quotas
            </Button>
          </div>
        </div>

        {/* Card 4: Enterprise Notifications */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-sm">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Platform Notifications</h3>
                <p className="text-xs text-slate-500 font-medium">Email dispatch & alert triggers</p>
              </div>
            </div>

            <div className="space-y-3 text-xs font-medium">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-800 font-semibold">New Competition Creation Alerts</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.notifications?.email_alerts)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, email_alerts: e.target.checked }
                    })
                  }
                  className="w-4 h-4 text-blue-600 rounded-md"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-800 font-semibold">High Plagiarism Risk Alert Trigger</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.notifications?.submission_alerts)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, submission_alerts: e.target.checked }
                    })
                  }
                  className="w-4 h-4 text-blue-600 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              isLoading={saving}
              onClick={() => handleSaveCategory('notifications', settings.notifications)}
              icon={Save}
            >
              Save Notification Preferences
            </Button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
