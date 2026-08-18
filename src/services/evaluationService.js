import { supabase } from './supabase';

const validateScore = (score, name) => {
  const num = Number(score);
  if (isNaN(num) || !Number.isInteger(num) || num < 0 || num > 10) {
    throw new Error(`${name} must be an integer between 0 and 10.`);
  }
  return num;
};

/**
 * Create a new evaluation for a submission
 */
export const createEvaluation = async ({
  competitionId,
  submissionId,
  organizerId,
  innovationScore,
  technicalScore,
  problemSolvingScore,
  executionScore,
  presentationScore,
  feedback = ''
}) => {
  const inn = validateScore(innovationScore, 'Innovation Score');
  const tech = validateScore(technicalScore, 'Technical Implementation Score');
  const ps = validateScore(problemSolvingScore, 'Problem Solving Score');
  const exec = validateScore(executionScore, 'Project Execution Score');
  const pres = validateScore(presentationScore, 'Presentation Score');

  // Verify that the competition is owned by the organizer
  const { data: comp, error: compErr } = await supabase
    .from('competitions')
    .select('id, organizer_id')
    .eq('id', competitionId)
    .single();

  if (compErr || !comp) {
    throw new Error('Competition not found or access denied.');
  }

  if (comp.organizer_id !== organizerId) {
    throw new Error('You can only evaluate submissions for competitions you own.');
  }

  const { data, error } = await supabase
    .from('evaluations')
    .upsert(
      {
        competition_id: competitionId,
        submission_id: submissionId,
        organizer_id: organizerId,
        innovation_score: inn,
        technical_score: tech,
        problem_solving_score: ps,
        execution_score: exec,
        presentation_score: pres,
        feedback: feedback || null,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'submission_id, organizer_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update an existing evaluation by evaluation ID
 */
export const updateEvaluation = async ({
  evaluationId,
  innovationScore,
  technicalScore,
  problemSolvingScore,
  executionScore,
  presentationScore,
  feedback = ''
}) => {
  const inn = validateScore(innovationScore, 'Innovation Score');
  const tech = validateScore(technicalScore, 'Technical Implementation Score');
  const ps = validateScore(problemSolvingScore, 'Problem Solving Score');
  const exec = validateScore(executionScore, 'Project Execution Score');
  const pres = validateScore(presentationScore, 'Presentation Score');

  const { data, error } = await supabase
    .from('evaluations')
    .update({
      innovation_score: inn,
      technical_score: tech,
      problem_solving_score: ps,
      execution_score: exec,
      presentation_score: pres,
      feedback: feedback || null,
      updated_at: new Date().toISOString()
    })
    .eq('id', evaluationId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get evaluation for a specific submission ID
 */
export const getEvaluationForSubmission = async (submissionId) => {
  const { data, error } = await supabase
    .from('evaluations')
    .select('*')
    .eq('submission_id', submissionId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

/**
 * Get all evaluations for a competition ID
 */
export const getCompetitionEvaluations = async (competitionId) => {
  const { data, error } = await supabase
    .from('evaluations')
    .select('*')
    .eq('competition_id', competitionId);

  if (error) throw error;
  return data || [];
};

/**
 * Get public competition leaderboard (Participant View & Rank Lookup)
 * Uses secure Supabase RPC 'get_public_competition_leaderboard'
 * Returns ONLY public columns: rank, submission_id, project_title, project_type, participant_id, participant_name, team_name, total_score, is_self
 */
export const getPublicCompetitionLeaderboard = async (competitionId, currentParticipantId = null) => {
  // 1. Try secure Database RPC first
  try {
    const { data: rpcData, error: rpcErr } = await supabase
      .rpc('get_public_competition_leaderboard', { p_competition_id: competitionId });

    if (!rpcErr && rpcData) {
      return rpcData.map(item => ({
        id: item.submission_id,
        submission_id: item.submission_id,
        project_title: item.project_title,
        project_type: item.project_type,
        participant_id: item.participant_id,
        participant_name: item.participant_name || 'Participant',
        team_name: item.team_name || '',
        total_score: item.total_score,
        rank: Number(item.rank),
        is_self: currentParticipantId ? item.participant_id === currentParticipantId : false
      }));
    }
  } catch (_) {}

  // 2. JS Fallback query
  const { data: subs, error: subsErr } = await supabase
    .from('submissions')
    .select(`
      id,
      project_title,
      project_type,
      participant_id,
      participants:participants(id, full_name, team_name)
    `)
    .eq('competition_id', competitionId);

  if (subsErr) throw subsErr;

  const { data: evals, error: evalsErr } = await supabase
    .from('evaluations')
    .select('submission_id, total_score')
    .eq('competition_id', competitionId);

  if (evalsErr) throw evalsErr;

  const evalMap = new Map();
  (evals || []).forEach(e => evalMap.set(e.submission_id, e.total_score));

  const evaluatedSubs = (subs || [])
    .filter(s => evalMap.has(s.id))
    .map(s => ({
      id: s.id,
      submission_id: s.id,
      project_title: s.project_title,
      project_type: s.project_type,
      participant_id: s.participant_id,
      participant_name: s.participants?.full_name || 'Participant',
      team_name: s.participants?.team_name || '',
      total_score: evalMap.get(s.id),
      is_self: currentParticipantId ? s.participant_id === currentParticipantId : false
    }));

  evaluatedSubs.sort((a, b) => b.total_score - a.total_score);

  let currentRank = 1;
  const leaderboard = evaluatedSubs.map((item, idx) => {
    if (idx > 0 && item.total_score < evaluatedSubs[idx - 1].total_score) {
      currentRank = idx + 1;
    }
    return {
      ...item,
      rank: currentRank
    };
  });

  return leaderboard;
};

/**
 * Get participant's evaluation and calculated rank in competition
 */
export const getParticipantEvaluation = async (participantId, competitionId) => {
  // Fetch participant submission
  const { data: sub, error: subErr } = await supabase
    .from('submissions')
    .select('*')
    .eq('participant_id', participantId)
    .maybeSingle();

  if (subErr || !sub) return null;

  // Fetch evaluation for this submission
  const { data: evalData, error: evalErr } = await supabase
    .from('evaluations')
    .select('*')
    .eq('submission_id', sub.id)
    .maybeSingle();

  if (evalErr || !evalData) {
    return { submission: sub, evaluation: null, rank: null, totalEvaluated: 0 };
  }

  // Fetch public leaderboard to derive exact competition-scoped rank matching Organizer view
  const leaderboard = await getPublicCompetitionLeaderboard(competitionId, participantId);
  const matched = leaderboard.find(item => item.participant_id === participantId || item.submission_id === sub.id);

  const rank = matched ? matched.rank : 1;

  return {
    submission: sub,
    evaluation: evalData,
    rank,
    totalEvaluated: leaderboard.length
  };
};

/**
 * Get full competition rankings matrix (Organizer View)
 */
export const getCompetitionRankings = async (competitionId) => {
  // Fetch submissions with participant details
  const { data: subs, error: subsErr } = await supabase
    .from('submissions')
    .select(`
      *,
      participants:participants(full_name, team_name, email)
    `)
    .eq('competition_id', competitionId);

  if (subsErr) throw subsErr;

  // Fetch evaluations
  const { data: evals, error: evalsErr } = await supabase
    .from('evaluations')
    .select('*')
    .eq('competition_id', competitionId);

  if (evalsErr) throw evalsErr;

  const evalMap = new Map();
  (evals || []).forEach(e => evalMap.set(e.submission_id, e));

  // Combine submission + evaluation
  const items = (subs || []).map(s => ({
    ...s,
    evaluation: evalMap.get(s.id) || null,
    total_score: evalMap.get(s.id)?.total_score ?? -1
  }));

  // Separate evaluated and unevaluated
  const evaluated = items.filter(i => i.evaluation !== null);
  const unevaluated = items.filter(i => i.evaluation === null);

  // Sort evaluated by total_score DESC
  evaluated.sort((a, b) => b.total_score - a.total_score);

  // Calculate ranks handling ties consistently
  let currentRank = 1;
  const rankedEvaluated = evaluated.map((item, idx) => {
    if (idx > 0 && item.total_score < evaluated[idx - 1].total_score) {
      currentRank = idx + 1;
    }
    return {
      ...item,
      rank: currentRank
    };
  });

  return {
    ranked: rankedEvaluated,
    unevaluated
  };
};
