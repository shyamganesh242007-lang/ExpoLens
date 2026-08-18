-- ====================================================================
-- MIGRATION: Update Competition Schedule Constraints
-- Removes submission_start_at constraints and enforces:
-- 1. registration_start_at <= registration_end_at
-- 2. registration_end_at <= submission_deadline_at
-- ====================================================================

-- Drop outdated constraints referencing submission_start_at
ALTER TABLE public.competitions DROP CONSTRAINT IF EXISTS chk_sub_timeline;
ALTER TABLE public.competitions DROP CONSTRAINT IF EXISTS chk_reg_sub_order;

-- Add updated schedule constraints
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_reg_timeline'
    ) THEN
        ALTER TABLE public.competitions
            ADD CONSTRAINT chk_reg_timeline
            CHECK (
                registration_start_at IS NULL OR
                registration_end_at IS NULL OR
                (registration_start_at <= registration_end_at)
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_reg_deadline_order'
    ) THEN
        ALTER TABLE public.competitions
            ADD CONSTRAINT chk_reg_deadline_order
            CHECK (
                registration_end_at IS NULL OR
                submission_deadline_at IS NULL OR
                (registration_end_at <= submission_deadline_at)
            );
    END IF;
END $$;
