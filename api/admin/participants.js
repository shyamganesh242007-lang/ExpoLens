import { createClient } from '@supabase/supabase-js';
import { generateAIProjectAnalysis } from '../../src/services/aiService.js';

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

export default async function handler(req, res) {
  try {
    const [partRes, compRes, orgRes, subRes, evalRes, aiRes] = await Promise.all([
      supabase.from('participants').select('id, user_id, competition_id, full_name, email, team_name, created_at').order('full_name', { ascending: true }),
      supabase.from('competitions').select('id, title, slug, event_date, status, organizer_id'),
      supabase.from('organizers').select('id, full_name, organization_name, email'),
      supabase.from('submissions').select('id, competition_id, participant_id, project_title, project_type, problem_statement, proposed_solution, tech_stack, github_url, demo_url, created_at'),
      supabase.from('evaluations').select('id, submission_id, total_score, feedback, created_at'),
      supabase.from('ai_project_analyses').select('id, submission_id, ai_suggested_scores, similarity_data, ai_summary')
    ]);

    const participants = partRes.data || [];
    const competitions = compRes.data || [];
    const organizers = orgRes.data || [];
    const submissions = subRes.data || [];
    const evaluations = evalRes.data || [];
    const aiAnalyses = aiRes.data || [];

    const compMap = new Map();
    competitions.forEach(c => compMap.set(c.id, c));

    const orgMap = new Map();
    organizers.forEach(o => orgMap.set(o.id, o));

    const subMap = new Map();
    submissions.forEach(s => subMap.set(s.participant_id, s));

    const evalMap = new Map();
    evaluations.forEach(e => {
      if (e.submission_id) evalMap.set(e.submission_id, e);
    });

    const aiMap = new Map();
    aiAnalyses.forEach(a => {
      if (a.submission_id) aiMap.set(a.submission_id, a);
    });

    const formatted = participants.map(p => {
      const comp = compMap.get(p.competition_id);
      const org = comp ? orgMap.get(comp.organizer_id) : null;
      const sub = subMap.get(p.id) || null;
      const evaluation = sub ? evalMap.get(sub.id) : null;

      let aiAnalysis = sub ? aiMap.get(sub.id) : null;
      if (sub && !aiAnalysis) {
        try {
          const competing = submissions.filter(s => s.competition_id === sub.competition_id && s.id !== sub.id);
          aiAnalysis = generateAIProjectAnalysis(sub, competing);
        } catch (_) {}
      }

      const similarityPercentage = aiAnalysis?.similarity_data?.similarity_percentage !== undefined
        ? `${aiAnalysis.similarity_data.similarity_percentage}%`
        : 'Pending';
      const aiScore = aiAnalysis?.ai_suggested_scores?.total_score !== undefined
        ? aiAnalysis.ai_suggested_scores.total_score
        : 'Pending';
      const judgeScore = evaluation?.total_score !== undefined
        ? evaluation.total_score
        : 'Pending';
      const finalScore = evaluation?.total_score !== undefined
        ? evaluation.total_score
        : aiScore !== 'Pending'
        ? aiScore
        : 'Pending';

      return {
        id: p.id,
        userId: p.user_id,
        fullName: p.full_name || 'Participant',
        email: p.email || '',
        teamName: p.team_name || 'Solo Participant',
        college: org?.organization_name || 'University / Tech Hub',
        createdAt: p.created_at,
        competitionTitle: comp?.title || 'Unknown Event',
        competitionSlug: comp?.slug || '',
        organizerName: org?.full_name || 'Organizer',
        organizationName: org?.organization_name || 'University / Tech Hub',
        hasSubmitted: Boolean(sub),
        submissionTitle: sub?.project_title || null,
        projectType: sub?.project_type || null,
        submission: sub ? {
          ...sub,
          similarityPercentage,
          aiScore,
          judgeScore,
          finalScore
        } : null,
        finalScore: sub ? finalScore : 'Not Submitted'
      };
    });

    return sendJson(res, 200, formatted);
  } catch (error) {
    console.error('[API ADMIN PARTICIPANTS ERROR]', error);
    return sendJson(res, 500, []);
  }
}
