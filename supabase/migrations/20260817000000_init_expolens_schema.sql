-- ExpoLens AI Day 1 Database Migration & RLS Security Script

-- 1. ORGANIZERS TABLE
CREATE TABLE IF NOT EXISTS public.organizers (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    organization_name TEXT,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. COMPETITIONS TABLE
CREATE TABLE IF NOT EXISTS public.competitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID NOT NULL REFERENCES public.organizers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    rules TEXT,
    event_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'evaluating', 'completed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PARTICIPANTS TABLE (Competition Membership)
CREATE TABLE IF NOT EXISTS public.participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    competition_id UUID NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    team_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_competition UNIQUE(user_id, competition_id)
);

-- 4. SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id UUID NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
    participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
    project_title TEXT NOT NULL,
    problem_statement TEXT NOT NULL,
    proposed_solution TEXT NOT NULL,
    tech_stack TEXT[] NOT NULL DEFAULT '{}',
    github_url TEXT,
    demo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_participant_submission UNIQUE(participant_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- RLS: ORGANIZERS TABLE
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Organizers read own profile" ON public.organizers;
CREATE POLICY "Organizers read own profile" ON public.organizers
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Organizers insert own profile" ON public.organizers;
CREATE POLICY "Organizers insert own profile" ON public.organizers
    FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Organizers update own profile" ON public.organizers;
CREATE POLICY "Organizers update own profile" ON public.organizers
    FOR UPDATE USING (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- RLS: COMPETITIONS TABLE
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public view active competitions" ON public.competitions;
CREATE POLICY "Public view active competitions" ON public.competitions
    FOR SELECT USING (true); -- Public / Participants can view competition metadata for join links

DROP POLICY IF EXISTS "Organizers create competitions" ON public.competitions;
CREATE POLICY "Organizers create competitions" ON public.competitions
    FOR INSERT WITH CHECK (auth.uid() = organizer_id);

DROP POLICY IF EXISTS "Organizers update own competitions" ON public.competitions;
CREATE POLICY "Organizers update own competitions" ON public.competitions
    FOR UPDATE USING (auth.uid() = organizer_id);

DROP POLICY IF EXISTS "Organizers delete own competitions" ON public.competitions;
CREATE POLICY "Organizers delete own competitions" ON public.competitions
    FOR DELETE USING (auth.uid() = organizer_id);

-- ----------------------------------------------------------------------------
-- RLS: PARTICIPANTS TABLE
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Participants read own membership" ON public.participants;
CREATE POLICY "Participants read own membership" ON public.participants
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Participants create membership" ON public.participants;
CREATE POLICY "Participants create membership" ON public.participants
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Organizers view competition participants" ON public.participants;
CREATE POLICY "Organizers view competition participants" ON public.participants
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- ----------------------------------------------------------------------------
-- RLS: SUBMISSIONS TABLE
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Participants view own submission" ON public.submissions;
CREATE POLICY "Participants view own submission" ON public.submissions
    FOR SELECT USING (
        participant_id IN (
            SELECT id FROM public.participants WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Participants create own submission" ON public.submissions;
CREATE POLICY "Participants create own submission" ON public.submissions
    FOR INSERT WITH CHECK (
        participant_id IN (
            SELECT id FROM public.participants WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Participants update own submission" ON public.submissions;
CREATE POLICY "Participants update own submission" ON public.submissions
    FOR UPDATE USING (
        participant_id IN (
            SELECT id FROM public.participants WHERE user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Organizers view competition submissions" ON public.submissions;
CREATE POLICY "Organizers view competition submissions" ON public.submissions
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );
