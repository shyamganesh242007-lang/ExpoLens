import { supabase } from './supabase';
import { getEffectiveCompetitionStatus } from '../utils/formatters';

/**
 * Fetch helper with fallback to direct Supabase client
 */
const fetchAdminEndpoint = async (endpoint) => {
  try {
    const res = await fetch(endpoint);
    if (res.ok) {
      const json = await res.json();
      return json;
    }
  } catch (_) {}
  return null;
};

/**
 * Get Platform-Wide Aggregated Statistics for Super Admin
 */
export const getPlatformStats = async () => {
  // 1. Try server API endpoint
  const apiData = await fetchAdminEndpoint('/api/admin/dashboard');
  if (apiData && typeof apiData.totalEvents === 'number' && (apiData.totalEvents > 0 || apiData.totalParticipants > 0 || apiData.totalOrganizers > 0)) {
    return apiData;
  }

  // 2. Direct Supabase Query with parallel execution
  try {
    const [
      organizersRes,
      competitionsRes,
      participantsRes,
      submissionsRes
    ] = await Promise.all([
      supabase.from('organizers').select('id, full_name, organization_name, email, created_at', { count: 'exact' }),
      supabase.from('competitions').select(`
        id,
        organizer_id,
        title,
        slug,
        status,
        event_date,
        registration_start_at,
        registration_end_at,
        submission_deadline_at,
        created_at,
        organizers (id, full_name, organization_name, email),
        participants (id),
        submissions (id)
      `, { count: 'exact' }),
      supabase.from('participants').select('id, user_id, competition_id, full_name, created_at', { count: 'exact' }),
      supabase.from('submissions').select('id, project_title, project_type, competition_id, created_at', { count: 'exact' })
    ]);

    const rawOrganizers = organizersRes.data || [];
    const rawCompetitions = competitionsRes.data || [];
    const rawParticipants = participantsRes.data || [];
    const rawSubmissions = submissionsRes.data || [];

    // Log query results for debug validation as requested
    console.log('[DEBUG SUPER ADMIN COUNTS]', {
      organizers: organizersRes.count ?? rawOrganizers.length,
      participants: participantsRes.count ?? rawParticipants.length,
      competitions: competitionsRes.count ?? rawCompetitions.length,
      submissions: submissionsRes.count ?? rawSubmissions.length
    });

    const totalEvents = competitionsRes.count ?? rawCompetitions.length;
    let totalParticipants = participantsRes.count ?? rawParticipants.length;
    let totalOrganizers = organizersRes.count ?? rawOrganizers.length;
    let totalSubmissions = submissionsRes.count ?? rawSubmissions.length;

    // Relational fallback if table direct count is 0
    if (totalOrganizers === 0) {
      const orgSet = new Set();
      rawCompetitions.forEach(c => {
        if (c.organizer_id) orgSet.add(c.organizer_id);
        if (c.organizers?.id) orgSet.add(c.organizers.id);
      });
      totalOrganizers = orgSet.size;
    }

    if (totalParticipants === 0) {
      let relParts = 0;
      rawCompetitions.forEach(c => {
        relParts += c.participants?.length || 0;
      });
      if (relParts > 0) totalParticipants = relParts;
    }

    if (totalSubmissions === 0) {
      let relSubs = 0;
      rawCompetitions.forEach(c => {
        relSubs += c.submissions?.length || 0;
      });
      if (relSubs > 0) totalSubmissions = relSubs;
    }

    // Unique Projects count
    const uniqueProjectTitles = new Set();
    rawSubmissions.forEach(s => {
      if (s.project_title && s.project_title.trim()) {
        uniqueProjectTitles.add(s.project_title.trim().toLowerCase());
      } else if (s.id) {
        uniqueProjectTitles.add(s.id);
      }
    });
    const uniqueProjects = uniqueProjectTitles.size > 0 ? uniqueProjectTitles.size : totalSubmissions;

    // Ongoing, upcoming, completed normalized calculation using shared helper
    let ongoingEvents = 0;
    let upcomingEvents = 0;
    let completedEvents = 0;

    rawCompetitions.forEach(c => {
      const st = getEventStatus(c);
      if (st === 'Upcoming') upcomingEvents++;
      else if (st === 'Completed') completedEvents++;
      else ongoingEvents++;
    });

    return {
      totalOrganizers,
      totalParticipants,
      totalEvents,
      uniqueProjects,
      ongoingEvents,
      upcomingEvents,
      completedEvents,
      totalSubmissions
    };
  } catch (err) {
    console.error('[SUPER ADMIN] Error loading platform stats:', err);
    return {
      totalOrganizers: 0,
      totalParticipants: 0,
      totalEvents: 0,
      uniqueProjects: 0,
      ongoingEvents: 0,
      upcomingEvents: 0,
      completedEvents: 0,
      totalSubmissions: 0
    };
  }
};

/**
 * Get All Participants Across the Platform
 */
export const getAllParticipants = async () => {
  // 1. Try server API endpoint
  const apiData = await fetchAdminEndpoint('/api/admin/participants');
  if (Array.isArray(apiData) && apiData.length > 0) {
    return apiData;
  }

  // 2. Direct Supabase Query
  try {
    const { data: participants, error } = await supabase
      .from('participants')
      .select(`
        id,
        user_id,
        competition_id,
        full_name,
        email,
        team_name,
        created_at,
        competitions (
          id,
          title,
          slug,
          event_date,
          status,
          organizers (
            id,
            full_name,
            organization_name
          )
        ),
        submissions (
          id,
          project_title,
          project_type,
          created_at
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    console.log('[DEBUG SUPER ADMIN PARTICIPANTS COUNT]', participants?.length || 0);

    return (participants || []).map(p => {
      const sub = p.submissions && p.submissions.length > 0 ? p.submissions[0] : null;
      return {
        id: p.id,
        userId: p.user_id,
        fullName: p.full_name || 'Participant',
        email: p.email || '',
        teamName: p.team_name || 'Solo Participant',
        createdAt: p.created_at,
        competitionTitle: p.competitions?.title || 'Unknown Event',
        competitionSlug: p.competitions?.slug || '',
        organizerName: p.competitions?.organizers?.full_name || 'Unknown Organizer',
        organizationName: p.competitions?.organizers?.organization_name || 'University / Tech Hub',
        hasSubmitted: Boolean(sub),
        submissionTitle: sub?.project_title || null,
        projectType: sub?.project_type || null
      };
    });
  } catch (err) {
    console.error('[SUPER ADMIN] Error fetching all participants:', err);
    return [];
  }
};

/**
 * Get All Organizers with Aggregated Metrics & Ranking
 */
export const getAllOrganizers = async () => {
  // 1. Try server API endpoint
  const apiData = await fetchAdminEndpoint('/api/admin/organizers');
  if (Array.isArray(apiData) && apiData.length > 0) {
    return apiData;
  }

  // 2. Direct Supabase Query
  try {
    const [orgRes, compRes] = await Promise.all([
      supabase.from('organizers').select(`
        id,
        full_name,
        organization_name,
        email,
        created_at,
        is_suspended,
        competitions (
          id,
          title,
          status,
          participants (id),
          submissions (id)
        )
      `).order('created_at', { ascending: false }),
      supabase.from('competitions').select(`
        id,
        organizer_id,
        title,
        status,
        organizers (
          id,
          full_name,
          organization_name,
          email,
          created_at,
          is_suspended
        ),
        participants (id),
        submissions (id)
      `)
    ]);

    const organizersList = orgRes.data || [];
    const competitionsList = compRes.data || [];

    const orgMap = new Map();

    organizersList.forEach(org => {
      const comps = org.competitions || [];
      let participantCount = 0;
      let submissionCount = 0;

      comps.forEach(c => {
        participantCount += c.participants?.length || 0;
        submissionCount += c.submissions?.length || 0;
      });

      orgMap.set(org.id, {
        id: org.id,
        fullName: org.full_name || 'Organizer',
        organizationName: org.organization_name || 'Independent Organizer',
        email: org.email || '',
        createdAt: org.created_at || new Date().toISOString(),
        isSuspended: Boolean(org.is_suspended),
        eventCount: comps.length,
        participantCount,
        submissionCount,
        competitions: comps
      });
    });

    competitionsList.forEach(c => {
      if (c.organizers && c.organizers.id && !orgMap.has(c.organizers.id)) {
        orgMap.set(c.organizers.id, {
          id: c.organizers.id,
          fullName: c.organizers.full_name || 'Organizer',
          organizationName: c.organizers.organization_name || 'Organization',
          email: c.organizers.email || '',
          createdAt: c.organizers.created_at || new Date().toISOString(),
          isSuspended: Boolean(c.organizers.is_suspended),
          eventCount: 1,
          participantCount: c.participants?.length || 0,
          submissionCount: c.submissions?.length || 0,
          competitions: [c]
        });
      }
    });

    const result = Array.from(orgMap.values());
    console.log('[DEBUG SUPER ADMIN ORGANIZERS COUNT]', result.length);
    return result;
  } catch (err) {
    console.error('[SUPER ADMIN] Error fetching all organizers:', err);
    return [];
  }
};

/**
 * Toggle Organizer Suspension Status
 */
export const toggleOrganizerStatus = async (organizerId, newSuspendedState) => {
  try {
    const { data, error } = await supabase
      .from('organizers')
      .update({ is_suspended: newSuspendedState })
      .eq('id', organizerId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('[SUPER ADMIN] Error updating organizer status:', err);
    throw err;
  }
};

/**
 * Get All Events / Competitions with Organizer & Participant Counts
 */
export const getAllCompetitions = async () => {
  // 1. Try server API endpoint
  const apiData = await fetchAdminEndpoint('/api/admin/events');
  if (Array.isArray(apiData) && apiData.length > 0) {
    return apiData;
  }

  // 2. Direct Supabase Query
  try {
    const { data: competitions, error } = await supabase
      .from('competitions')
      .select(`
        id,
        organizer_id,
        title,
        slug,
        description,
        rules,
        event_date,
        registration_start_at,
        registration_end_at,
        submission_deadline_at,
        status,
        is_disabled,
        created_at,
        organizers (
          id,
          full_name,
          organization_name,
          email
        ),
        participants (id),
        submissions (id)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    console.log('[DEBUG SUPER ADMIN COMPETITIONS COUNT]', competitions?.length || 0);

    return (competitions || []).map(comp => {
      const effStatus = getEventStatus(comp);
      return {
        ...comp,
        effectiveStatus: effStatus,
        participantCount: comp.participants?.length || 0,
        submissionCount: comp.submissions?.length || 0,
        organizerName: comp.organizers?.full_name || 'Unknown Organizer',
        organizationName: comp.organizers?.organization_name || 'Independent',
        organizerEmail: comp.organizers?.email || '',
        isDisabled: false
      };
    });
  } catch (err) {
    console.error('[SUPER ADMIN] Error fetching all competitions:', err);
    return [];
  }
};

/**
 * Toggle Competition Disabled Status
 */
export const toggleCompetitionStatus = async (competitionId, newDisabledState) => {
  try {
    const { data, error } = await supabase
      .from('competitions')
      .update({ is_disabled: newDisabledState })
      .eq('id', competitionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('[SUPER ADMIN] Error updating competition status:', err);
    throw err;
  }
};

/**
 * Get All Submissions Across the Platform for Auditing
 */
export const getAllSubmissions = async () => {
  // 1. Try server API endpoint
  const apiData = await fetchAdminEndpoint('/api/admin/submissions');
  if (Array.isArray(apiData) && apiData.length > 0) {
    return apiData;
  }

  // 2. Direct Supabase Query
  try {
    const { data: submissions, error } = await supabase
      .from('submissions')
      .select(`
        id,
        competition_id,
        participant_id,
        project_title,
        project_type,
        problem_statement,
        proposed_solution,
        tech_stack,
        github_url,
        demo_url,
        created_at,
        competitions (
          id,
          title,
          slug,
          organizers (
            id,
            full_name,
            organization_name
          )
        ),
        participants (
          id,
          full_name,
          email,
          team_name
        ),
        evaluations (
          id,
          total_score,
          feedback,
          created_at
        ),
        ai_project_analyses (
          id,
          ai_suggested_scores,
          similarity_data,
          ai_summary,
          created_at
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    console.log('[DEBUG SUPER ADMIN SUBMISSIONS COUNT]', submissions?.length || 0);

    return (submissions || []).map(sub => {
      const evaluation = sub.evaluations && sub.evaluations.length > 0 ? sub.evaluations[0] : null;
      const aiAnalysis = sub.ai_project_analyses && sub.ai_project_analyses.length > 0 ? sub.ai_project_analyses[0] : null;

      const similarityPercentage = aiAnalysis?.similarity_data?.similarity_percentage || 0;
      const riskLevel = aiAnalysis?.similarity_data?.risk_level || 'low';
      const aiSuggestedTotal = aiAnalysis?.ai_suggested_scores?.total_score || null;
      const judgeTotal = evaluation?.total_score || null;

      return {
        id: sub.id,
        competitionId: sub.competition_id,
        projectTitle: sub.project_title,
        projectType: sub.project_type || 'software',
        problemStatement: sub.problem_statement,
        proposedSolution: sub.proposed_solution,
        techStack: Array.isArray(sub.tech_stack) ? sub.tech_stack : [],
        githubUrl: sub.github_url,
        demoUrl: sub.demo_url,
        createdAt: sub.created_at,
        competitionTitle: sub.competitions?.title || 'Unknown Event',
        competitionSlug: sub.competitions?.slug || '',
        organizerName: sub.competitions?.organizers?.full_name || 'Organizer',
        organizationName: sub.competitions?.organizers?.organization_name || 'Organization',
        participantName: sub.participants?.full_name || 'Participant',
        participantEmail: sub.participants?.email || '',
        teamName: sub.participants?.team_name || '',
        evaluation,
        aiAnalysis,
        similarityPercentage,
        riskLevel,
        aiSuggestedTotal,
        judgeTotal,
        finalScore: judgeTotal || aiSuggestedTotal || 'Pending'
      };
    });
  } catch (err) {
    console.error('[SUPER ADMIN] Error fetching all submissions:', err);
    return [];
  }
};

/**
 * Get Real Activity Feed from Supabase Timestamps
 */
export const getLiveActivityFeed = async (limit = 10) => {
  try {
    const [
      competitionsRes,
      participantsRes,
      submissionsRes,
      organizersRes
    ] = await Promise.all([
      supabase.from('competitions').select('id, title, created_at, organizers(full_name)').order('created_at', { ascending: false }).limit(limit),
      supabase.from('participants').select('id, full_name, team_name, created_at, competitions(title)').order('created_at', { ascending: false }).limit(limit),
      supabase.from('submissions').select('id, project_title, project_type, created_at, competitions(title), participants(full_name)').order('created_at', { ascending: false }).limit(limit),
      supabase.from('organizers').select('id, full_name, organization_name, created_at').order('created_at', { ascending: false }).limit(limit)
    ]);

    const feed = [];

    (organizersRes.data || []).forEach(o => {
      feed.push({
        id: `org-${o.id}`,
        type: 'organizer',
        title: `${o.full_name || 'Organizer'} registered (${o.organization_name || 'Institution'})`,
        timestamp: new Date(o.created_at || Date.now()),
        tag: 'Organizer',
        color: 'blue'
      });
    });

    (competitionsRes.data || []).forEach(c => {
      feed.push({
        id: `comp-${c.id}`,
        type: 'competition',
        title: `${c.organizers?.full_name || 'Organizer'} created ${c.title}`,
        timestamp: new Date(c.created_at || Date.now()),
        tag: 'Event',
        color: 'cyan'
      });
    });

    (participantsRes.data || []).forEach(p => {
      feed.push({
        id: `part-${p.id}`,
        type: 'participant',
        title: `${p.full_name || 'Participant'} joined ${p.competitions?.title || 'Competition'}`,
        timestamp: new Date(p.created_at || Date.now()),
        tag: 'Joined',
        color: 'purple'
      });
    });

    (submissionsRes.data || []).forEach(s => {
      feed.push({
        id: `sub-${s.id}`,
        type: 'submission',
        title: `${s.participants?.full_name || 'Participant'} submitted ${s.project_title || 'Project'}`,
        timestamp: new Date(s.created_at || Date.now()),
        tag: 'Submission',
        color: 'emerald'
      });
    });

    feed.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return feed.slice(0, limit);
  } catch (err) {
    console.error('[SUPER ADMIN] Error fetching activity feed:', err);
    return [];
  }
};

/**
 * Get Platform Analytics and Trend Charts
 */
export const getPlatformAnalytics = async () => {
  try {
    const [
      competitionsRes,
      participantsRes,
      submissionsRes,
      aiAnalysesRes,
      organizersRes
    ] = await Promise.all([
      supabase.from('competitions').select('id, title, created_at, status'),
      supabase.from('participants').select('id, created_at, team_name'),
      supabase.from('submissions').select('id, project_type, created_at'),
      supabase.from('ai_project_analyses').select('id, created_at, similarity_data'),
      supabase.from('organizers').select('id, full_name, organization_name')
    ]);

    const competitions = competitionsRes.data || [];
    const participants = participantsRes.data || [];
    const submissions = submissionsRes.data || [];
    const aiAnalyses = aiAnalysesRes.data || [];
    const organizers = organizersRes.data || [];

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const monthlyEvents = [];
    const monthlyParticipants = [];
    const monthlySubmissions = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mLabel = monthNames[d.getMonth()];
      const year = d.getFullYear();
      const monthIndex = d.getMonth();

      const eventsCount = competitions.filter(c => {
        const cDate = new Date(c.created_at);
        return cDate.getMonth() === monthIndex && cDate.getFullYear() === year;
      }).length;

      const partCount = participants.filter(p => {
        const pDate = new Date(p.created_at);
        return pDate.getMonth() === monthIndex && pDate.getFullYear() === year;
      }).length;

      const subCount = submissions.filter(s => {
        const sDate = new Date(s.created_at);
        return sDate.getMonth() === monthIndex && sDate.getFullYear() === year;
      }).length;

      monthlyEvents.push({ month: mLabel, count: eventsCount });
      monthlyParticipants.push({ month: mLabel, count: partCount });
      monthlySubmissions.push({ month: mLabel, count: subCount });
    }

    const softwareCount = submissions.filter(s => (s.project_type || '').toLowerCase() === 'software').length;
    const hardwareCount = submissions.filter(s => (s.project_type || '').toLowerCase() === 'hardware').length;
    const hybridCount = submissions.filter(s => (s.project_type || '').toLowerCase() === 'hybrid').length;

    let lowRisk = 0;
    let moderateRisk = 0;
    let highRisk = 0;

    aiAnalyses.forEach(a => {
      const pct = a.similarity_data?.similarity_percentage || 0;
      if (pct >= 70) highRisk++;
      else if (pct >= 40) moderateRisk++;
      else lowRisk++;
    });

    const orgMap = {};
    organizers.forEach(o => {
      const name = o.organization_name || o.full_name || 'Independent';
      orgMap[name] = (orgMap[name] || 0) + 1;
    });

    const topOrganizations = Object.entries(orgMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      monthlyEvents,
      monthlyParticipants,
      monthlySubmissions,
      submissionTypes: [
        { type: 'Software', count: softwareCount, color: '#2563EB' },
        { type: 'Hardware', count: hardwareCount, color: '#F59E0B' },
        { type: 'Hybrid', count: hybridCount, color: '#8B5CF6' }
      ],
      aiRiskDistribution: { lowRisk, moderateRisk, highRisk },
      topOrganizations
    };
  } catch (err) {
    console.error('[SUPER ADMIN] Error calculating platform analytics:', err);
    return {
      monthlyEvents: [],
      monthlyParticipants: [],
      monthlySubmissions: [],
      submissionTypes: [],
      aiRiskDistribution: { lowRisk: 0, moderateRisk: 0, highRisk: 0 },
      topOrganizations: []
    };
  }
};

/**
 * Get All Judges Across the Platform
 */
export const getAllJudges = async () => {
  try {
    const { data: organizers, error } = await supabase
      .from('organizers')
      .select(`
        id,
        full_name,
        organization_name,
        email,
        created_at,
        is_suspended,
        competitions (
          id,
          title,
          status,
          evaluations (id, total_score, created_at)
        )
      `);

    if (error) throw error;

    return (organizers || []).map(org => {
      const comps = org.competitions || [];
      let totalEvaluated = 0;
      comps.forEach(c => {
        totalEvaluated += c.evaluations?.length || 0;
      });

      return {
        id: org.id,
        name: org.full_name,
        email: org.email,
        organization: org.organization_name || 'Independent Evaluator',
        assignedEvents: comps.length,
        evaluationsCompleted: totalEvaluated,
        competitions: comps.map(c => ({ id: c.id, title: c.title, status: c.status })),
        status: org.is_suspended ? 'Suspended' : 'Active'
      };
    });
  } catch (err) {
    console.error('[SUPER ADMIN] Error fetching all judges:', err);
    return [];
  }
};

const DEFAULT_SETTINGS = {
  platform: {
    platform_name: 'ExpoLens AI',
    maintenance_mode: false,
    support_email: 'shyamganesh242007@gmail.com'
  },
  ai_settings: {
    similarity_threshold: 70,
    model_version: 'Gemini 1.5 Pro / Flash',
    auto_analyze_submissions: true
  },
  competition_limits: {
    max_participants: 500,
    max_judges: 20
  },
  notifications: {
    email_alerts: true,
    submission_alerts: true
  }
};

export const getPlatformSettings = async () => {
  try {
    const { data, error } = await supabase.from('system_settings').select('*');
    if (error || !data || data.length === 0) {
      return DEFAULT_SETTINGS;
    }
    const settings = { ...DEFAULT_SETTINGS };
    data.forEach(item => {
      settings[item.key] = item.value;
    });
    return settings;
  } catch (_) {
    return DEFAULT_SETTINGS;
  }
};

export const updatePlatformSettings = async (categoryKey, values) => {
  try {
    const { data, error } = await supabase
      .from('system_settings')
      .upsert({ key: categoryKey, value: values, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw error;
    return await getPlatformSettings();
  } catch (err) {
    return DEFAULT_SETTINGS;
  }
};
