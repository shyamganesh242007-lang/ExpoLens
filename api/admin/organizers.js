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
    const [orgRes, compRes, partRes, subRes] = await Promise.all([
      supabase.from('organizers').select('id, full_name, organization_name, email, created_at'),
      supabase.from('competitions').select('id, organizer_id, title, slug, event_date, status, created_at'),
      supabase.from('participants').select('id, competition_id, full_name, email, team_name, created_at'),
      supabase.from('submissions').select('id, competition_id, participant_id, project_title, project_type, created_at')
    ]);

    const organizersList = orgRes.data || [];
    const competitionsList = compRes.data || [];
    const participantsList = partRes.data || [];
    const submissionsList = subRes.data || [];

    const orgMap = new Map();

    organizersList.forEach(org => {
      const orgComps = competitionsList.filter(c => c.organizer_id === org.id);
      const compIds = new Set(orgComps.map(c => c.id));
      const orgParts = participantsList.filter(p => compIds.has(p.competition_id));
      const orgSubs = submissionsList.filter(s => compIds.has(s.competition_id));

      let completedEvents = 0;
      let upcomingEvents = 0;
      let ongoingEvents = 0;

      orgComps.forEach(c => {
        const st = getEventStatus(c);
        if (st === 'Upcoming') upcomingEvents++;
        else if (st === 'Completed') completedEvents++;
        else ongoingEvents++;
      });

      orgMap.set(org.id, {
        id: org.id,
        fullName: org.full_name || 'Organizer',
        organizationName: org.organization_name || 'Independent Organizer',
        email: org.email || '',
        createdAt: org.created_at || new Date().toISOString(),
        isSuspended: false,
        eventCount: orgComps.length,
        participantCount: orgParts.length,
        submissionCount: orgSubs.length,
        completedEvents,
        upcomingEvents,
        ongoingEvents,
        competitions: orgComps,
        recentParticipants: orgParts.slice(0, 5),
        recentSubmissions: orgSubs.slice(0, 5)
      });
    });

    // Handle any competition host not in public.organizers
    competitionsList.forEach(c => {
      if (c.organizer_id && !orgMap.has(c.organizer_id)) {
        const compIds = new Set([c.id]);
        const orgParts = participantsList.filter(p => compIds.has(p.competition_id));
        const orgSubs = submissionsList.filter(s => compIds.has(s.competition_id));

        const st = getEventStatus(c);

        orgMap.set(c.organizer_id, {
          id: c.organizer_id,
          fullName: 'Organizer',
          organizationName: 'University / Tech Hub',
          email: '',
          createdAt: c.created_at || new Date().toISOString(),
          isSuspended: false,
          eventCount: 1,
          participantCount: orgParts.length,
          submissionCount: orgSubs.length,
          completedEvents: st === 'Completed' ? 1 : 0,
          upcomingEvents: st === 'Upcoming' ? 1 : 0,
          ongoingEvents: st === 'Ongoing' ? 1 : 0,
          competitions: [c],
          recentParticipants: orgParts.slice(0, 5),
          recentSubmissions: orgSubs.slice(0, 5)
        });
      }
    });

    const result = Array.from(orgMap.values());
    return sendJson(res, 200, result);
  } catch (error) {
    console.error('[API ADMIN ORGANIZERS ERROR]', error);
    return sendJson(res, 500, []);
  }
}
