import { supabase } from './supabase';

const LOCAL_STORAGE_SESSION = 'expolens_session';

export const getCurrentSession = () => {
  const session = localStorage.getItem(LOCAL_STORAGE_SESSION);
  return session ? JSON.parse(session) : null;
};

export const setCurrentSession = (user) => {
  if (user) {
    localStorage.setItem(LOCAL_STORAGE_SESSION, JSON.stringify(user));
  } else {
    localStorage.removeItem(LOCAL_STORAGE_SESSION);
  }
};

/**
 * Organizer Sign Up
 * Instant authenticated registration flow.
 */
export const signUpOrganizer = async ({ fullName, organizationName, email, password }) => {
  try {
    await supabase.auth.signOut();
  } catch (_) {}

  console.log('[DEBUG EXPOLENS] 1. Executing supabase.auth.signUp for organizer:', email);

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        role: 'organizer',
        full_name: fullName,
        organization_name: organizationName || ''
      }
    }
  });

  if (authError) {
    console.error('[DEBUG EXPOLENS] Organizer signUpError:', authError.message);
    throw authError;
  }

  let activeUser = authData?.user;
  let activeSession = authData?.session;

  if (!activeSession) {
    console.log('[DEBUG EXPOLENS] Organizer session null after signUp. Signing in with password...');
    const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (signInErr) throw signInErr;
    activeUser = signInData.user;
    activeSession = signInData.session;
  }

  console.log('[DEBUG EXPOLENS] 2. Active authenticated user id:', activeUser.id);

  const { data: orgRow, error: profileError } = await supabase
    .from('organizers')
    .insert({
      id: activeUser.id,
      full_name: fullName,
      organization_name: organizationName || '',
      email
    })
    .select()
    .single();

  if (profileError && !profileError.message.includes('duplicate')) {
    console.error('[DEBUG EXPOLENS] profileError on organizers insert:', profileError);
    throw profileError;
  }

  const userProfile = {
    id: activeUser.id,
    email: activeUser.email,
    role: 'organizer',
    full_name: fullName,
    organization_name: organizationName || ''
  };

  setCurrentSession(userProfile);
  return { user: userProfile, session: activeSession };
};

/**
 * Organizer Login
 * Direct login with authenticated profile retrieval.
 */
export const loginOrganizer = async ({ email, password }) => {
  console.log('[DEBUG EXPOLENS] Logging in organizer:', email);

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    console.error('[DEBUG EXPOLENS] Organizer login error:', error.message);
    throw error;
  }

  let { data: profile } = await supabase
    .from('organizers')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!profile) {
    console.log('[DEBUG EXPOLENS] Profile missing on login. Inserting for auth.uid():', data.user.id);
    const fullName = data.user.user_metadata?.full_name || data.user.email.split('@')[0];
    const organizationName = data.user.user_metadata?.organization_name || '';

    const { data: newProfile, error: insertError } = await supabase
      .from('organizers')
      .insert({
        id: data.user.id,
        full_name: fullName,
        organization_name: organizationName,
        email: data.user.email
      })
      .select()
      .single();

    if (insertError && !insertError.message.includes('duplicate')) {
      throw insertError;
    }

    profile = newProfile || {
      id: data.user.id,
      full_name: fullName,
      organization_name: organizationName,
      email: data.user.email
    };
  }

  const userProfile = {
    id: data.user.id,
    email: data.user.email,
    role: 'organizer',
    full_name: profile.full_name,
    organization_name: profile.organization_name || ''
  };

  setCurrentSession(userProfile);
  return { user: userProfile, session: data.session };
};

/**
 * Participant Registration / Login for a specific competition
 * Ensures active authenticated JWT session before inserting into public.participants.
 * Prefills full_name and team_name from prior competition membership as convenience.
 */
export const authenticateParticipantForCompetition = async ({
  email,
  password,
  fullName,
  teamName,
  competitionId,
  isSignUp = true
}) => {
  console.log('[DEBUG PARTICIPANT AUTH] Starting auth for:', email, '| competitionId:', competitionId, '| isSignUp:', isSignUp);

  let authUser = null;
  let authSession = null;

  if (isSignUp) {
    try {
      await supabase.auth.signOut();
    } catch (_) {}

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role: 'participant',
          full_name: fullName
        }
      }
    });

    if (signUpError && !signUpError.message.includes('User already registered')) {
      console.error('[DEBUG PARTICIPANT AUTH] signUpError:', signUpError.message);
      throw signUpError;
    }

    if (signUpData?.user && signUpData?.session) {
      authUser = signUpData.user;
      authSession = signUpData.session;
      console.log('[DEBUG PARTICIPANT AUTH] Fresh signup session established for user_id:', authUser.id);
    } else {
      console.log('[DEBUG PARTICIPANT AUTH] Session null or existing user. Signing in with password...');
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        console.error('[DEBUG PARTICIPANT AUTH] signInError:', signInError.message);
        throw signInError;
      }

      authUser = signInData.user;
      authSession = signInData.session;
      console.log('[DEBUG PARTICIPANT AUTH] Login session established for existing user_id:', authUser.id);
    }
  } else {
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (signInError) {
      console.error('[DEBUG PARTICIPANT AUTH] signInError on login:', signInError.message);
      throw signInError;
    }

    authUser = signInData.user;
    authSession = signInData.session;
  }

  if (!authUser || !authSession) {
    throw new Error('Failed to establish an active authenticated participant session.');
  }

  console.log('[DEBUG PARTICIPANT AUTH] Verified auth.uid() =', authUser.id, '| Inserting into public.participants for competition:', competitionId);

  // Fetch competition-specific membership row for THIS competition
  const { data: existingMemberships, error: fetchMemErr } = await supabase
    .from('participants')
    .select('*')
    .eq('user_id', authUser.id)
    .eq('competition_id', competitionId);

  if (fetchMemErr) {
    console.error('[DEBUG PARTICIPANT AUTH] fetchMemErr:', fetchMemErr);
  }

  let membershipRecord = existingMemberships && existingMemberships.length > 0 ? existingMemberships[0] : null;

  if (!membershipRecord) {
    // Look up any prior participant records for this user across other competitions to prefill full_name and team_name
    let defaultFullName = fullName || authUser.user_metadata?.full_name;
    let defaultTeamName = teamName || '';

    const { data: priorParticipants } = await supabase
      .from('participants')
      .select('full_name, team_name')
      .eq('user_id', authUser.id)
      .order('created_at', { ascending: false });

    if (priorParticipants && priorParticipants.length > 0) {
      if (!defaultFullName) {
        defaultFullName = priorParticipants[0].full_name;
      }
      if (!defaultTeamName) {
        defaultTeamName = priorParticipants[0].team_name;
      }
    }

    if (!defaultFullName) {
      defaultFullName = email.split('@')[0];
    }

    const { data: newMem, error: memError } = await supabase
      .from('participants')
      .insert({
        user_id: authUser.id,
        competition_id: competitionId,
        full_name: defaultFullName,
        email: email,
        team_name: defaultTeamName
      })
      .select()
      .single();

    if (memError) {
      console.error('[DEBUG PARTICIPANT AUTH] memError on insert:', memError);
      throw memError;
    }
    membershipRecord = newMem;
    console.log('[DEBUG PARTICIPANT AUTH] Membership record created successfully for new event:', membershipRecord.id);
  }

  const sessionUser = {
    id: authUser.id,
    email: authUser.email,
    role: 'participant',
    full_name: membershipRecord.full_name,
    team_name: membershipRecord.team_name,
    membership_id: membershipRecord.id,
    competition_id: competitionId
  };

  setCurrentSession(sessionUser);
  return { user: sessionUser, session: authSession, membership: membershipRecord };
};

/**
 * Sign Out
 */
export const signOut = async () => {
  try {
    await supabase.auth.signOut();
  } catch (_) {}
  setCurrentSession(null);
};
