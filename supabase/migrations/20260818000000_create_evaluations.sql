-- ExpoLens AI Migration: Create evaluations table and RLS policies

-- 1. EVALUATIONS TABLE
CREATE TABLE IF NOT EXISTS public.evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id UUID NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
    submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
    organizer_id UUID NOT NULL REFERENCES public.organizers(id) ON DELETE CASCADE,
    innovation_score INTEGER NOT NULL CHECK (innovation_score BETWEEN 0 AND 10),
    technical_score INTEGER NOT NULL CHECK (technical_score BETWEEN 0 AND 10),
    problem_solving_score INTEGER NOT NULL CHECK (problem_solving_score BETWEEN 0 AND 10),
    execution_score INTEGER NOT NULL CHECK (execution_score BETWEEN 0 AND 10),
    presentation_score INTEGER NOT NULL CHECK (presentation_score BETWEEN 0 AND 10),
    total_score INTEGER GENERATED ALWAYS AS (
        innovation_score + technical_score + problem_solving_score + execution_score + presentation_score
    ) STORED,
    feedback TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_submission_organizer UNIQUE(submission_id, organizer_id)
);

-- 2. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_evaluations_competition_id ON public.evaluations(competition_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_submission_id ON public.evaluations(submission_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_organizer_id ON public.evaluations(organizer_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_total_score ON public.evaluations(total_score DESC);

-- 3. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- RLS: Organizers can SELECT evaluations belonging to competitions they own
DROP POLICY IF EXISTS "Organizers view competition evaluations" ON public.evaluations;
CREATE POLICY "Organizers view competition evaluations" ON public.evaluations
    FOR SELECT USING (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- RLS: Organizers can INSERT evaluation for submissions belonging to competitions they own
DROP POLICY IF EXISTS "Organizers create competition evaluations" ON public.evaluations;
CREATE POLICY "Organizers create competition evaluations" ON public.evaluations
    FOR INSERT WITH CHECK (
        auth.uid() = organizer_id AND
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- RLS: Organizers can UPDATE evaluations belonging to competitions they own
DROP POLICY IF EXISTS "Organizers update competition evaluations" ON public.evaluations;
CREATE POLICY "Organizers update competition evaluations" ON public.evaluations
    FOR UPDATE USING (
        auth.uid() = organizer_id AND
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- RLS: Participants can SELECT ONLY the evaluation belonging to their own submission
DROP POLICY IF EXISTS "Participants view own evaluation" ON public.evaluations;
CREATE POLICY "Participants view own evaluation" ON public.evaluations
    FOR SELECT USING (
        submission_id IN (
            SELECT id FROM public.submissions WHERE participant_id IN (
                SELECT id FROM public.participants WHERE user_id = auth.uid()
            )
        )
    );
