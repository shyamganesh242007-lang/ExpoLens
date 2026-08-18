export const formatDate = (dateString) => {
  if (!dateString) return 'TBA';
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'TBA';
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

export const formatTechStack = (techArray) => {
  if (!techArray || !Array.isArray(techArray)) return [];
  return techArray.map(t => t.trim()).filter(Boolean);
};

export const formatProjectType = (type) => {
  switch (type) {
    case 'software':
      return 'Software';
    case 'hardware':
      return 'Hardware';
    case 'hybrid':
      return 'Hardware + Software';
    default:
      return 'Not specified';
  }
};

/**
 * Calculates effective competition lifecycle status dynamically based on event_date:
 * - 'upcoming': event_date is in the future
 * - 'active': event_date is today
 * - 'completed': event_date is in the past
 */
export const getCompetitionLifecycleStatus = (eventDateStr) => {
  if (!eventDateStr) return 'active';

  // Get local YYYY-MM-DD for today
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  // Normalize eventDateStr to YYYY-MM-DD
  const eventDateClean = String(eventDateStr).split('T')[0];

  if (eventDateClean > todayStr) {
    return 'upcoming';
  } else if (eventDateClean === todayStr) {
    return 'active';
  } else {
    return 'completed';
  }
};

export const getEffectiveCompetitionStatus = (competition) => {
  if (!competition) return 'active';
  return getCompetitionLifecycleStatus(competition.event_date);
};

/**
 * Helper to check registration window status for a competition:
 * - 'NOT_OPEN': now < registration_start_at
 * - 'OPEN': registration_start_at <= now <= registration_end_at (or dates are null)
 * - 'CLOSED': now > registration_end_at
 */
export const getRegistrationScheduleStatus = (comp) => {
  if (!comp) return { status: 'OPEN', isAllowed: true, message: 'Registration is open.' };

  const now = new Date().getTime();

  if (comp.registration_start_at) {
    const regStart = new Date(comp.registration_start_at).getTime();
    if (!isNaN(regStart) && now < regStart) {
      return {
        status: 'NOT_OPEN',
        isAllowed: false,
        message: 'Registration is not open yet.'
      };
    }
  }

  if (comp.registration_end_at) {
    const regEnd = new Date(comp.registration_end_at).getTime();
    if (!isNaN(regEnd) && now > regEnd) {
      return {
        status: 'CLOSED',
        isAllowed: false,
        message: 'Registration is closed.'
      };
    }
  }

  return {
    status: 'OPEN',
    isAllowed: true,
    message: 'Registration is open.'
  };
};

/**
 * Helper to check project submission deadline status for an already-registered participant:
 * - 'OPEN': now <= submission_deadline_at (or submission_deadline_at is null)
 * - 'CLOSED': now > submission_deadline_at
 */
export const getSubmissionDeadlineStatus = (comp) => {
  if (!comp) return { status: 'OPEN', isAllowed: true, message: 'Project submission is open.' };

  const now = new Date().getTime();

  if (comp.submission_deadline_at) {
    const subDead = new Date(comp.submission_deadline_at).getTime();
    if (!isNaN(subDead) && now > subDead) {
      return {
        status: 'CLOSED',
        isAllowed: false,
        message: 'Project submission deadline has passed.'
      };
    }
  }

  return {
    status: 'OPEN',
    isAllowed: true,
    message: 'You are registered. Project submission is open.'
  };
};
