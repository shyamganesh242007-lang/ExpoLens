-- ====================================================================
-- MIGRATION: Add Event Schedule & Deadline Foundation Columns to Competitions
-- ====================================================================

-- 1. ADD TIMELINE COLUMNS (NULLABLE FOR BACKWARD COMPATIBILITY)
ALTER TABLE public.competitions
    ADD COLUMN IF NOT EXISTS registration_start_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS registration_end_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS submission_start_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS submission_deadline_at TIMESTAMPTZ;

-- 2. ADD CHECK CONSTRAINTS FOR SCHEDULE VALIDATION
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
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_sub_timeline'
    ) THEN
        ALTER TABLE public.competitions
            ADD CONSTRAINT chk_sub_timeline
            CHECK (
                submission_start_at IS NULL OR
                submission_deadline_at IS NULL OR
                (submission_start_at <= submission_deadline_at)
            );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_reg_sub_order'
    ) THEN
        ALTER TABLE public.competitions
            ADD CONSTRAINT chk_reg_sub_order
            CHECK (
                registration_end_at IS NULL OR
                submission_start_at IS NULL OR
                (registration_end_at <= submission_start_at)
            );
    END IF;
END $$;
