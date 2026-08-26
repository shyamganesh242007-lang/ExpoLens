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
 * Standardized Event Status Calculator (Based strictly on single event_date):
 * - today === event_date -> 'Ongoing' / 'ONGOING'
 * - today < event_date -> 'Upcoming' / 'UPCOMING'
 * - today > event_date -> 'Completed' / 'COMPLETED'
 */
export const getEventStatus = (eventOrDate) => {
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

export const getEffectiveCompetitionStatus = (competition) => {
  const status = getEventStatus(competition);
  if (status === 'Ongoing') return 'active';
  if (status === 'Upcoming') return 'upcoming';
  return 'completed';
};

export const getCompetitionLifecycleStatus = (eventDateStr) => {
  return getEffectiveCompetitionStatus({ event_date: eventDateStr });
};

/**
 * Helper to check registration window status for a competition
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
 * Helper to check submission deadline window status for a competition
 */
export const getSubmissionDeadlineStatus = (comp) => {
  if (!comp) return { status: 'OPEN', isAllowed: true, message: 'Submissions are open.' };

  const now = new Date().getTime();

  if (comp.submission_start_at) {
    const subStart = new Date(comp.submission_start_at).getTime();
    if (!isNaN(subStart) && now < subStart) {
      return {
        status: 'NOT_OPEN',
        isAllowed: false,
        message: 'Submissions are not open yet.'
      };
    }
  }

  if (comp.submission_deadline_at) {
    const subDeadline = new Date(comp.submission_deadline_at).getTime();
    if (!isNaN(subDeadline) && now > subDeadline) {
      return {
        status: 'CLOSED',
        isAllowed: false,
        message: 'Submission deadline has passed.'
      };
    }
  }

  return {
    status: 'OPEN',
    isAllowed: true,
    message: 'Submissions are open.'
  };
};
