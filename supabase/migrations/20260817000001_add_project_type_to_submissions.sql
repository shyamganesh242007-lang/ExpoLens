-- ExpoLens AI Migration: Add project_type column to public.submissions table

ALTER TABLE public.submissions 
ADD COLUMN IF NOT EXISTS project_type TEXT CHECK (project_type IN ('software', 'hardware', 'hybrid') OR project_type IS NULL);

-- Comment on column for clarity
COMMENT ON COLUMN public.submissions.project_type IS 'Category of project submission: software, hardware, or hybrid (Hardware + Software)';
