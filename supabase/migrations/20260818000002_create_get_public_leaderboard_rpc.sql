-- ====================================================================
-- MIGRATION: Create get_public_competition_leaderboard RPC Function
-- Allows authenticated participants to securely query public competition leaderboard
-- and official ranks WITHOUT exposing private competitor evaluation columns.
-- ====================================================================

CREATE OR REPLACE FUNCTION public.get_public_competition_leaderboard(p_competition_id UUID)
RETURNS TABLE (
    submission_id UUID,
    project_title TEXT,
    project_type TEXT,
    participant_id UUID,
    participant_name TEXT,
    team_name TEXT,
    total_score INT,
    rank BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    WITH evaluated_subs AS (
        SELECT 
            s.id AS submission_id,
            s.project_title,
            s.project_type,
            s.participant_id,
            COALESCE(p.full_name, 'Participant') AS participant_name,
            COALESCE(p.team_name, '') AS team_name,
            e.total_score,
            DENSE_RANK() OVER (ORDER BY e.total_score DESC) AS rank
        FROM public.submissions s
        JOIN public.evaluations e ON e.submission_id = s.id
        LEFT JOIN public.participants p ON p.id = s.participant_id
        WHERE s.competition_id = p_competition_id
    )
    SELECT 
        es.submission_id,
        es.project_title,
        es.project_type,
        es.participant_id,
        es.participant_name,
        es.team_name,
        es.total_score,
        es.rank
    FROM evaluated_subs es
    ORDER BY es.rank ASC;
END;
$$;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION public.get_public_competition_leaderboard(UUID) TO authenticated;
