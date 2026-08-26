import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || 'https://tztougjfwmoecrypekqu.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_6TRs5vFzhD0eiNNA1Vh5NQ_BCeC_hq3';

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const sendJson = (res, statusCode, data) => {
  if (!res) return data;
  if (typeof res.status === 'function') {
    return res.status(statusCode).json(data);
  }
  if (typeof res.setHeader === 'function') {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
    return data;
  }
  return data;
};

const getEventStatus = (eventOrDate) => {
  if (!eventOrDate) return 'Upcoming';

  const rawDate = typeof eventOrDate === 'object' && eventOrDate !== null
    ? (eventOrDate.event_date || eventOrDate.created_at)
    : eventOrDate;

  if (!rawDate) return 'Upcoming';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const eventDate = new Date(rawDate);
  if (isNaN(eventDate.getTime())) return 'Upcoming';
  eventDate.setHours(0, 0, 0, 0);

  if (today.getTime() === eventDate.getTime()) {
    return 'Ongoing';
  } else if (today.getTime() < eventDate.getTime()) {
    return 'Upcoming';
  } else {
    return 'Completed';
  }
};

export default async function handler(req, res) {
  try {
    const [compRes, orgRes, partRes, subRes, evalRes, aiRes] = await Promise.all([
      supabase
        .from('competitions')
        .select(`
          id,
          organizer_id,
          title,
          slug,
          description,
          rules,
          event_date,
          status,
          created_at
        `)
        .order('created_at', { ascending: false }),
      supabase.from('organizers').select('id, full_name, organization_name, email'),
      supabase.from('participants').select('id, user_id, competition_id, full_name, email, team_name, created_at'),
      supabase.from('submissions').select('id, competition_id, participant_id, project_title, project_type, created_at'),
      supabase.from('evaluations').select('id, submission_id, total_score'),
      supabase.from('ai_project_analyses').select('id, submission_id, ai_suggested_scores')
    ]);

    const competitions = compRes.data || [];
    const organizers = orgRes.data || [];
    const participants = partRes.data || [];
    const submissions = subRes.data || [];
    const evaluations = evalRes.data || [];
    const aiAnalyses = aiRes.data || [];

    const orgMap = new Map();
    organizers.forEach(o => orgMap.set(o.id, o));

    const evalMap = new Map();
    evaluations.forEach(e => {
      if (e.submission_id) evalMap.set(e.submission_id, e);
    });

    const aiMap = new Map();
    aiAnalyses.forEach(a => {
      if (a.submission_id) aiMap.set(a.submission_id, a);
    });

    const formatted = competitions.map(comp => {
      const org = orgMap.get(comp.organizer_id);
      const effectiveStatus = getEventStatus(comp);

      const eventParticipants = participants.filter(p => p.competition_id === comp.id);
      const eventSubmissions = submissions.filter(s => s.competition_id === comp.id);
      const subMap = new Map(eventSubmissions.map(s => [s.participant_id, s]));

      let evaluatedCount = 0;
      const participantRoster = eventParticipants.map(p => {
        const sub = subMap.get(p.id);
        const evalRecord = sub ? evalMap.get(sub.id) : null;
        const aiRecord = sub ? aiMap.get(sub.id) : null;

        if (evalRecord || aiRecord) evaluatedCount++;

        const finalScore = evalRecord?.total_score !== undefined
          ? evalRecord.total_score
          : aiRecord?.ai_suggested_scores?.total_score !== undefined
          ? aiRecord.ai_suggested_scores.total_score
          : sub
          ? 'Pending'
          : '—';

        return {
          id: p.id,
          fullName: p.full_name,
          email: p.email,
          teamName: p.team_name || 'Solo',
          hasSubmitted: Boolean(sub),
          submissionTitle: sub?.project_title || null,
          finalScore
        };
      });

      return {
        ...comp,
        effectiveStatus,
        participantCount: eventParticipants.length,
        submissionCount: eventSubmissions.length,
        pendingCount: Math.max(eventParticipants.length - eventSubmissions.length, 0),
        evaluatedCount,
        organizerName: org?.full_name || 'Event Organizer',
        organizationName: org?.organization_name || 'University / Tech Hub',
        organizerEmail: org?.email || '',
        participantsList: participantRoster,
        isDisabled: false
      };
    });

    return sendJson(res, 200, formatted);
  } catch (error) {
    console.error('[API ADMIN EVENTS ERROR]', error);
    return sendJson(res, 500, []);
  }
}
