-- ExpoLens AI: Enterprise Super Admin Support & Multi-Tenant Audit RLS
-- Migration: 20260819000000_add_super_admin_support.sql

-- 1. ADD SUSPENSION / DISABLE FLAGS (NON-DESTRUCTIVE EXTENSIONS)
ALTER TABLE public.organizers 
ADD COLUMN IF NOT EXISTS is_suspended BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.competitions 
ADD COLUMN IF NOT EXISTS is_disabled BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. SYSTEM SETTINGS TABLE (PLATFORM LEVEL)
CREATE TABLE IF NOT EXISTS public.system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Default System Settings if not present
INSERT INTO public.system_settings (key, value)
VALUES 
    ('platform', '{"platform_name": "ExpoLens AI", "maintenance_mode": false, "allow_new_registrations": true}'::jsonb),
    ('ai_settings', '{"similarity_threshold": 70, "default_score_weight": 0.4, "auto_analyze_submissions": true}'::jsonb),
    ('competition_limits', '{"max_participants": 500, "max_judges": 20, "default_visibility": "public"}'::jsonb),
    ('notifications', '{"email_alerts": true, "submission_alerts": true, "evaluation_alerts": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 3. ENABLE RLS ON SYSTEM_SETTINGS
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- 4. SUPER ADMIN ACCESS POLICIES
-- Super Admin identification is verified through JWT claims (raw_app_meta_data->>'role' = 'super_admin' OR raw_user_meta_data->>'role' = 'super_admin')
-- Existing organizer and participant policies remain completely intact and strictly isolated.

DROP POLICY IF EXISTS "Super admins manage system settings" ON public.system_settings;
CREATE POLICY "Super admins manage system settings" ON public.system_settings
    FOR ALL USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins select all organizers" ON public.organizers;
CREATE POLICY "Super admins select all organizers" ON public.organizers
    FOR SELECT USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins update all organizers" ON public.organizers;
CREATE POLICY "Super admins update all organizers" ON public.organizers
    FOR UPDATE USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins select all competitions" ON public.competitions;
CREATE POLICY "Super admins select all competitions" ON public.competitions
    FOR SELECT USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins update all competitions" ON public.competitions;
CREATE POLICY "Super admins update all competitions" ON public.competitions
    FOR UPDATE USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins select all participants" ON public.participants;
CREATE POLICY "Super admins select all participants" ON public.participants
    FOR SELECT USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins select all submissions" ON public.submissions;
CREATE POLICY "Super admins select all submissions" ON public.submissions
    FOR SELECT USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );

DROP POLICY IF EXISTS "Super admins select all evaluations" ON public.evaluations;
CREATE POLICY "Super admins select all evaluations" ON public.evaluations
    FOR SELECT USING (
        (auth.jwt() -> 'user_metadata' ->> 'role') = 'super_admin' OR
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    );
