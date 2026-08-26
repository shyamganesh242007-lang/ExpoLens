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
    const [subRes, compRes, partRes, orgRes, aiRes, evalRes] = await Promise.all([
      supabase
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
          created_at
        `)
        .order('created_at', { ascending: false }),
      supabase.from('competitions').select('id, title, slug, organizer_id, event_date'),
      supabase.from('participants').select('id, full_name, email, team_name'),
      supabase.from('organizers').select('id, full_name, organization_name, email'),
      supabase.from('ai_project_analyses').select('id, submission_id, ai_suggested_scores, similarity_data, ai_summary'),
      supabase.from('evaluations').select('id, submission_id, total_score, feedback, created_at')
    ]);

    const submissions = subRes.data || [];
    const competitions = compRes.data || [];
    const participants = partRes.data || [];
    const organizers = orgRes.data || [];
    const aiAnalyses = aiRes.data || [];
    const evaluations = evalRes.data || [];

    const compMap = new Map();
    competitions.forEach(c => compMap.set(c.id, c));

    const partMap = new Map();
    participants.forEach(p => partMap.set(p.id, p));

    const orgMap = new Map();
    organizers.forEach(o => orgMap.set(o.id, o));

    const aiMap = new Map();
    aiAnalyses.forEach(a => {
      if (a.submission_id) aiMap.set(a.submission_id, a);
    });

    const evalMap = new Map();
    evaluations.forEach(e => {
      if (e.submission_id) evalMap.set(e.submission_id, e);
    });

    const formatted = submissions.map(sub => {
      const comp = compMap.get(sub.competition_id);
      const part = partMap.get(sub.participant_id);
      const org = comp ? orgMap.get(comp.organizer_id) : null;
      const evaluation = evalMap.get(sub.id) || null;

      // Check for stored AI analysis or compute dynamically with engine
      let aiAnalysis = aiMap.get(sub.id);
      if (!aiAnalysis) {
        try {
          const competing = submissions.filter(s => s.competition_id === sub.competition_id && s.id !== sub.id);
          aiAnalysis = generateAIProjectAnalysis(sub, competing);
        } catch (_) {}
      }

      const similarityPercentage = aiAnalysis?.similarity_data?.similarity_percentage !== undefined
        ? `${aiAnalysis.similarity_data.similarity_percentage}%`
        : 'Pending';
      const riskLevel = aiAnalysis?.similarity_data?.risk_level || 'low';
      const aiSuggestedTotal = aiAnalysis?.ai_suggested_scores?.total_score !== undefined
        ? aiAnalysis.ai_suggested_scores.total_score
        : 'Pending';
      const judgeTotal = evaluation?.total_score !== undefined
        ? evaluation.total_score
        : 'Pending';
      const finalScore = evaluation?.total_score !== undefined
        ? evaluation.total_score
        : aiSuggestedTotal !== 'Pending'
        ? aiSuggestedTotal
        : 'Pending';

      return {
        id: sub.id,
        competitionId: sub.competition_id,
        projectTitle: sub.project_title || 'Untitled Project',
        projectType: sub.project_type || 'software',
        problemStatement: sub.problem_statement,
        proposedSolution: sub.proposed_solution,
        techStack: Array.isArray(sub.tech_stack) ? sub.tech_stack : [],
        githubUrl: sub.github_url,
        demoUrl: sub.demo_url,
        createdAt: sub.created_at,
        competitionTitle: comp?.title || 'Unknown Event',
        competitionSlug: comp?.slug || '',
        organizerName: org?.full_name || (comp ? 'Event Organizer' : 'Independent'),
        organizationName: org?.organization_name || 'University / Tech Hub',
        participantName: part?.full_name || 'Participant',
        participantEmail: part?.email || '',
        teamName: part?.team_name || '',
        evaluation,
        aiAnalysis,
        similarityPercentage,
        riskLevel,
        aiSuggestedTotal,
        judgeTotal,
        finalScore
      };
    });

    return sendJson(res, 200, formatted);
  } catch (error) {
    console.error('[API ADMIN SUBMISSIONS ERROR]', error);
    return sendJson(res, 500, []);
  }
}
