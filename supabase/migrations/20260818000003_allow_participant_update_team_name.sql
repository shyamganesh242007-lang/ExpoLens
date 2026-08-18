-- ====================================================================
-- MIGRATION: Allow Participants to Update Own Membership (Team Name)
-- Enables event-specific team_name updates on public.participants
-- ====================================================================

-- Grant privileges to authenticated role on participants table
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.participants TO authenticated;

-- Add RLS UPDATE Policy for Participants
DROP POLICY IF EXISTS "Participants update own membership" ON public.participants;
CREATE POLICY "Participants update own membership" ON public.participants
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
