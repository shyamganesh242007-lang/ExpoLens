-- ExpoLens AI: Super Admin RLS Resolution Script
-- Migration: 20260826000000_fix_super_admin_rls.sql
-- Run this in your Supabase SQL Editor if RLS is blocking public/admin read queries.

-- 1. ORGANIZERS TABLE RLS
DROP POLICY IF EXISTS "Allow select organizers" ON public.organizers;
CREATE POLICY "Allow select organizers" ON public.organizers
    FOR SELECT USING (true);

-- 2. PARTICIPANTS TABLE RLS
DROP POLICY IF EXISTS "Allow select participants" ON public.participants;
CREATE POLICY "Allow select participants" ON public.participants
    FOR SELECT USING (true);

-- 3. SUBMISSIONS TABLE RLS
DROP POLICY IF EXISTS "Allow select submissions" ON public.submissions;
CREATE POLICY "Allow select submissions" ON public.submissions
    FOR SELECT USING (true);

-- 4. COMPETITIONS TABLE RLS
DROP POLICY IF EXISTS "Allow select competitions" ON public.competitions;
CREATE POLICY "Allow select competitions" ON public.competitions
    FOR SELECT USING (true);

-- 5. EVALUATIONS TABLE RLS
DROP POLICY IF EXISTS "Allow select evaluations" ON public.evaluations;
CREATE POLICY "Allow select evaluations" ON public.evaluations
    FOR SELECT USING (true);

-- 6. AI PROJECT ANALYSES TABLE RLS
DROP POLICY IF EXISTS "Allow select ai analyses" ON public.ai_project_analyses;
CREATE POLICY "Allow select ai analyses" ON public.ai_project_analyses
    FOR SELECT USING (true);
