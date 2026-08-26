import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { createCompetition, updateCompetition, getCompetitionById } from '../../services/competitionService';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Trophy, Calendar, FileText, CheckCircle2, Copy, ArrowRight, Check, ExternalLink, Edit3, Save, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

// Helper to convert ISO timestamptz string (from DB) to input datetime-local format (YYYY-MM-DDTHH:mm)
const toInputDatetime = (isoStr) => {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch (_) {
    return '';
  }
};

// Helper to convert input datetime-local string to ISO string for DB (or null if empty)
const toISOOrNull = (datetimeStr) => {
  if (!datetimeStr || !datetimeStr.trim()) return null;
  try {
    const d = new Date(datetimeStr);
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  } catch (_) {
    return null;
  }
};

export const CreateCompetitionPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const { user, isOrganizer } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [createdComp, setCreatedComp] = useState(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    rules: '',
    eventDate: '',
    registrationStartAt: '',
    registrationEndAt: '',
    submissionDeadlineAt: ''
  });

  useEffect(() => {
    if (!user || !isOrganizer) {
      navigate('/organizer/auth');
      return;
    }

    if (isEdit) {
      const loadExisting = async () => {
        try {
          setLoadingInitial(true);
          const comp = await getCompetitionById(id);
          if (!comp) {
            toast.error('Competition not found');
            navigate('/organizer/dashboard');
            return;
          }
          if (comp.organizer_id !== user.id) {
            toast.error('You do not have permission to edit this competition');
            navigate('/organizer/dashboard');
            return;
          }
          setFormData({
            title: comp.title || '',
            description: comp.description || '',
            rules: comp.rules || '',
            eventDate: comp.event_date ? comp.event_date.split('T')[0] : '',
            registrationStartAt: toInputDatetime(comp.registration_start_at),
            registrationEndAt: toInputDatetime(comp.registration_end_at),
            submissionDeadlineAt: toInputDatetime(comp.submission_deadline_at)
          });
        } catch (err) {
          toast.error(err.message || 'Failed to load competition details for editing');
          navigate('/organizer/dashboard');
        } finally {
          setLoadingInitial(false);
        }
      };

      loadExisting();
    }
  }, [id, isEdit, user, isOrganizer, navigate]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Title and description are required.');
      return;
    }

    // Schedule Timeline Validation
    const regStart = formData.registrationStartAt ? new Date(formData.registrationStartAt).getTime() : null;
    const regEnd = formData.registrationEndAt ? new Date(formData.registrationEndAt).getTime() : null;
    const subDead = formData.submissionDeadlineAt ? new Date(formData.submissionDeadlineAt).getTime() : null;

    if (regStart && regEnd && regStart > regEnd) {
      toast.error('Registration End date/time must be on or after Registration Start date/time.');
      return;
    }

    if (regEnd && subDead && regEnd > subDead) {
      toast.error('Submission Deadline must be on or after Registration End date/time.');
      return;
    }

    setLoading(true);
    try {
      const schedulePayload = {
        title: formData.title,
        description: formData.description,
        rules: formData.rules,
        eventDate: formData.eventDate,
        registrationStartAt: toISOOrNull(formData.registrationStartAt),
        registrationEndAt: toISOOrNull(formData.registrationEndAt),
        submissionDeadlineAt: toISOOrNull(formData.submissionDeadlineAt)
      };

      if (isEdit) {
        await updateCompetition(id, schedulePayload);
        toast.success('Competition updated successfully!');
        navigate(`/organizer/competitions/${id}`);
      } else {
        const comp = await createCompetition({
          organizerId: user.id,
          ...schedulePayload
        });
        setCreatedComp(comp);
        toast.success('Competition event created successfully!');
      }
    } catch (err) {
      toast.error(err.message || `Failed to ${isEdit ? 'update' : 'create'} competition`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!createdComp) return;
    const link = `${window.location.origin}/join/${createdComp.slug}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Unique event link copied!');
    setTimeout(() => setCopied(false), 2500);
  };

  if (loadingInitial) {
    return <LoadingSpinner fullScreen label="Loading Event Details for Editing..." />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 relative overflow-hidden">
      {/* Ambient Blue Radial Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-blue-500/10 via-cyan-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <div className="mb-8">
          <Link
            to={isEdit ? `/organizer/competitions/${id}` : '/organizer/dashboard'}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors inline-flex items-center gap-1 mb-2"
          >
            ← Back to {isEdit ? 'Event Management' : 'Dashboard'}
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {isEdit ? 'Edit Competition Details' : 'Create Competition Event'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isEdit
              ? 'Update event title, event schedule, description, and guidelines without affecting participant data or join link.'
              : 'Set up an event, publish guidelines, configure event schedule, and generate a unique join link for participants.'}
          </p>
        </div>

        {createdComp ? (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-10 shadow-xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4 text-emerald-600 shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900">Competition Published!</h2>
            <p className="text-slate-500 text-sm mt-1 mb-6">
              <strong className="text-slate-900 font-semibold">{createdComp.title}</strong> is now live. Share the unique link below with your student participants.
            </p>

            {/* Generated Link Box */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 mb-8 text-left max-w-xl mx-auto">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-2">
                Unique Participant Join Link
              </span>
              <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-sm font-mono text-blue-600 font-medium truncate">
                  {`${window.location.origin}/join/${createdComp.slug}`}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shrink-0 shadow-sm active:scale-95"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to={`/join/${createdComp.slug}`} target="_blank">
                <Button variant="secondary" icon={ExternalLink}>
                  Preview Participant Page
                </Button>
              </Link>
              <Link to={`/organizer/competitions/${createdComp.id}`}>
                <Button variant="primary" icon={ArrowRight}>
                  Open Competition Management Hub
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Competition Title *
                </label>
                <div className="relative">
                  <Trophy className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. IFET Expo 2026 or AI Innovation Hackathon"
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Event Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                  />
                </div>
              </div>

              {/* EVENT SCHEDULE SECTION */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-5">
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-200">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Event Schedule <span className="text-slate-500 font-normal lowercase">(optional)</span>
                  </h3>
                </div>

                {/* 1. Registration Window */}
                <div>
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-3">
                    Registration Window
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Registration Start
                      </label>
                      <input
                        type="datetime-local"
                        name="registrationStartAt"
                        value={formData.registrationStartAt}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-mono focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Registration End
                      </label>
                      <input
                        type="datetime-local"
                        name="registrationEndAt"
                        value={formData.registrationEndAt}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-mono focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Project Submission */}
                <div>
                  <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block mb-3">
                    Project Submission Deadline
                  </span>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Submission Deadline
                    </label>
                    <input
                      type="datetime-local"
                      name="submissionDeadlineAt"
                      value={formData.submissionDeadlineAt}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-mono focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the competition objectives, eligible domains, and key criteria..."
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Rules & Guidelines
                </label>
                <textarea
                  name="rules"
                  rows={4}
                  value={formData.rules}
                  onChange={handleChange}
                  placeholder="List guidelines for project submission, team size, code repository links, demo video requirements..."
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
                <Link to={isEdit ? `/organizer/competitions/${id}` : '/organizer/dashboard'}>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" variant="primary" isLoading={loading} icon={isEdit ? Save : Trophy}>
                  {isEdit ? 'Save Changes' : 'Generate Link & Publish Event'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
