import { supabase } from './supabase';
import { generateCompetitionSlug } from '../utils/slugGenerator';

/**
 * Create Competition with optional event schedule
 */
export const createCompetition = async ({
  organizerId,
  title,
  description,
  rules,
  eventDate,
  registrationStartAt = null,
  registrationEndAt = null,
  submissionStartAt = null,
  submissionDeadlineAt = null
}) => {
  const slug = generateCompetitionSlug(title);

  const { data, error } = await supabase
    .from('competitions')
    .insert({
      organizer_id: organizerId,
      title,
      slug,
      description,
      rules: rules || '',
      event_date: eventDate || null,
      registration_start_at: registrationStartAt || null,
      registration_end_at: registrationEndAt || null,
      submission_start_at: submissionStartAt || null,
      submission_deadline_at: submissionDeadlineAt || null,
      status: 'active'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Update existing competition details and optional event schedule
 */
export const updateCompetition = async (
  competitionId,
  {
    title,
    description,
    rules,
    eventDate,
    registrationStartAt,
    registrationEndAt,
    submissionStartAt,
    submissionDeadlineAt
  }
) => {
  if (!title || !title.trim()) {
    throw new Error('Competition Title is required.');
  }
  if (!description || !description.trim()) {
    throw new Error('Description is required.');
  }

  const updatePayload = {
    title: title.trim(),
    description: description.trim(),
    rules: rules ? rules.trim() : '',
    event_date: eventDate || null,
    updated_at: new Date().toISOString()
  };

  if (registrationStartAt !== undefined) updatePayload.registration_start_at = registrationStartAt || null;
  if (registrationEndAt !== undefined) updatePayload.registration_end_at = registrationEndAt || null;
  if (submissionStartAt !== undefined) updatePayload.submission_start_at = submissionStartAt || null;
  if (submissionDeadlineAt !== undefined) updatePayload.submission_deadline_at = submissionDeadlineAt || null;

  const { data, error } = await supabase
    .from('competitions')
    .update(updatePayload)
    .eq('id', competitionId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get competitions by organizer ID
 */
export const getCompetitionsByOrganizer = async (organizerId) => {
  const { data, error } = await supabase
    .from('competitions')
    .select(`
      *,
      participants:participants(count),
      submissions:submissions(count)
    `)
    .eq('organizer_id', organizerId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data.map(comp => ({
    ...comp,
    participantCount: comp.participants?.[0]?.count || 0,
    submissionCount: comp.submissions?.[0]?.count || 0
  }));
};

/**
 * Get competition by Slug
 */
export const getCompetitionBySlug = async (slug) => {
  const { data, error } = await supabase
    .from('competitions')
    .select(`
      *,
      organizers:organizers(full_name, organization_name, email)
    `)
    .eq('slug', slug)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return data;
};

/**
 * Get competition detail by ID
 */
export const getCompetitionById = async (id) => {
  const { data, error } = await supabase
    .from('competitions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get participants list for a competition
 */
export const getCompetitionParticipants = async (competitionId) => {
  const { data, error } = await supabase
    .from('participants')
    .select('*')
    .eq('competition_id', competitionId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

/**
 * Get participant record by participant ID
 */
export const getParticipantById = async (participantId) => {
  const { data, error } = await supabase
    .from('participants')
    .select('*')
    .eq('id', participantId)
    .single();

  if (error) throw error;
  return data;
};
