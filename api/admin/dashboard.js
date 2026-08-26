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
        created_at
      `, { count: 'exact' }),
      supabase.from('participants').select('id, user_id, competition_id, full_name, created_at', { count: 'exact' }),
      supabase.from('submissions').select('id, project_title, project_type, competition_id, created_at', { count: 'exact' })
    ]);

    const rawOrganizers = organizersRes.data || [];
    const rawCompetitions = competitionsRes.data || [];
    const rawParticipants = participantsRes.data || [];
    const rawSubmissions = submissionsRes.data || [];

    const totalOrganizers = organizersRes.count ?? rawOrganizers.length;
    const totalParticipants = participantsRes.count ?? rawParticipants.length;
    const totalEvents = competitionsRes.count ?? rawCompetitions.length;
    const totalSubmissions = submissionsRes.count ?? rawSubmissions.length;

    // Distinct project titles count
    const uniqueProjectTitles = new Set();
    rawSubmissions.forEach(s => {
      if (s.project_title && s.project_title.trim()) {
        uniqueProjectTitles.add(s.project_title.trim().toLowerCase());
      } else if (s.id) {
        uniqueProjectTitles.add(s.id);
      }
    });
    const uniqueProjects = uniqueProjectTitles.size > 0 ? uniqueProjectTitles.size : totalSubmissions;

    // Ongoing, upcoming, completed normalized date calculation using single event_date
    let ongoingEvents = 0;
    let upcomingEvents = 0;
    let completedEvents = 0;

    rawCompetitions.forEach(c => {
      const st = getEventStatus(c);
      if (st === 'Upcoming') upcomingEvents++;
      else if (st === 'Completed') completedEvents++;
      else ongoingEvents++;
    });

    const result = {
      totalOrganizers,
      totalParticipants,
      totalEvents,
      uniqueProjects,
      ongoingEvents,
      upcomingEvents,
      completedEvents,
      totalSubmissions
    };

    return sendJson(res, 200, result);
  } catch (error) {
    console.error('[API ADMIN DASHBOARD ERROR]', error);
    const fallback = {
      totalOrganizers: 0,
      totalParticipants: 0,
      totalEvents: 0,
      uniqueProjects: 0,
      ongoingEvents: 0,
      upcomingEvents: 0,
      completedEvents: 0,
      totalSubmissions: 0,
      error: error.message
    };
    return sendJson(res, 500, fallback);
  }
}
