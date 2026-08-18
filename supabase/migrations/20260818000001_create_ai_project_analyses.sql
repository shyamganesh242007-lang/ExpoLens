-- ====================================================================
-- MIGRATION: Create public.ai_project_analyses Table & Security Policies
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.ai_project_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id UUID NOT NULL REFERENCES public.competitions(id) ON DELETE CASCADE,
    submission_id UUID NOT NULL UNIQUE REFERENCES public.submissions(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'analyzed' CHECK (status IN ('not_analyzed', 'analyzing', 'analyzed', 'failed')),
    analysis_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    similarity_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    ai_suggested_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
    ai_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Indexes for fast querying
CREATE INDEX IF NOT EXISTS idx_ai_analyses_comp ON public.ai_project_analyses(competition_id);
CREATE INDEX IF NOT EXISTS idx_ai_analyses_sub ON public.ai_project_analyses(submission_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.ai_project_analyses ENABLE ROW LEVEL SECURITY;

-- Grant table privileges to authenticated role (required for PostgREST)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_project_analyses TO authenticated;

-- Drop existing policies if any to prevent collisions
DROP POLICY IF EXISTS "Organizers manage AI analyses for own competitions" ON public.ai_project_analyses;
DROP POLICY IF EXISTS "Organizers select AI analyses for own competitions" ON public.ai_project_analyses;
DROP POLICY IF EXISTS "Organizers insert AI analyses for own competitions" ON public.ai_project_analyses;
DROP POLICY IF EXISTS "Organizers update AI analyses for own competitions" ON public.ai_project_analyses;
DROP POLICY IF EXISTS "Participants view AI analysis for own submission" ON public.ai_project_analyses;

-- 1. Organizers SELECT RLS Policy: View AI analyses for competitions they own
CREATE POLICY "Organizers select AI analyses for own competitions"
    ON public.ai_project_analyses
    FOR SELECT
    TO authenticated
    USING (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- 2. Organizers INSERT RLS Policy: Insert AI analysis for competitions they own
CREATE POLICY "Organizers insert AI analyses for own competitions"
    ON public.ai_project_analyses
    FOR INSERT
    TO authenticated
    WITH CHECK (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- 3. Organizers UPDATE RLS Policy: Re-analyze / update AI analysis for competitions they own
CREATE POLICY "Organizers update AI analyses for own competitions"
    ON public.ai_project_analyses
    FOR UPDATE
    TO authenticated
    USING (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    )
    WITH CHECK (
        competition_id IN (
            SELECT id FROM public.competitions WHERE organizer_id = auth.uid()
        )
    );

-- 4. Participants SELECT RLS Policy: View ONLY the AI analysis of their own submission
CREATE POLICY "Participants view AI analysis for own submission"
    ON public.ai_project_analyses
    FOR SELECT
    TO authenticated
    USING (
        submission_id IN (
            SELECT id FROM public.submissions WHERE participant_id IN (
                SELECT id FROM public.participants WHERE user_id = auth.uid()
            )
        )
    );
