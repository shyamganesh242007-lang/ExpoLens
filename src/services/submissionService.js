import { supabase } from './supabase';

const VALID_PROJECT_TYPES = ['software', 'hardware', 'hybrid'];

/**
 * Submit or update project submission
 */
export const submitProject = async ({
  competitionId,
  participantId,
  projectTitle,
  projectType,
  problemStatement,
  proposedSolution,
  techStack = [],
  githubUrl = '',
  demoUrl = '',
  teamName = undefined
}) => {
  if (!projectType || !VALID_PROJECT_TYPES.includes(projectType)) {
    throw new Error('Please select a valid Project Type (Software, Hardware, or Hardware + Software).');
  }

  // Update event-specific team_name on current participant membership row if provided
  if (teamName !== undefined) {
    const trimmedTeam = teamName ? teamName.trim() : '';
    const { error: partUpdateErr } = await supabase
      .from('participants')
      .update({ team_name: trimmedTeam })
      .eq('id', participantId);

    if (partUpdateErr) {
      console.error('[ERROR UPDATE TEAM] Failed to update team_name on participant membership row:', partUpdateErr);
      throw new Error(`Failed to update Team Name: ${partUpdateErr.message}`);
    }
  }

  const { data, error } = await supabase
    .from('submissions')
    .upsert(
      {
        competition_id: competitionId,
        participant_id: participantId,
        project_title: projectTitle,
        project_type: projectType,
        problem_statement: problemStatement,
        proposed_solution: proposedSolution,
        tech_stack: techStack,
        github_url: githubUrl || null,
        demo_url: demoUrl || null,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'participant_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get participant's submission for a competition
 */
export const getParticipantSubmission = async (participantId) => {
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('participant_id', participantId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // No submission yet
    throw error;
  }
  return data;
};

/**
 * Get all submissions for a competition (Organizer View)
 */
export const getCompetitionSubmissions = async (competitionId) => {
  const { data, error } = await supabase
    .from('submissions')
    .select(`
      *,
      participants:participants(full_name, team_name, email)
    `)
    .eq('competition_id', competitionId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};
