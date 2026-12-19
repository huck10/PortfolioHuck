-- ============================================================================
-- 002_rls_and_storage.sql
-- Row Level Security (RLS) Policies & Supabase Storage Buckets
-- ============================================================================

-- Helper function enforced inside PostgreSQL RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- Enable RLS on every table
-- ----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- admin_users policies (strictly private)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can read own admin record" ON public.admin_users;
CREATE POLICY "Admins can read own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- profile policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view portfolio profile" ON public.profile;
CREATE POLICY "Public can view portfolio profile"
  ON public.profile
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage profile" ON public.profile;
CREATE POLICY "Admins can manage profile"
  ON public.profile
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- projects policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
CREATE POLICY "Public can view published projects"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
CREATE POLICY "Admins can insert projects"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
CREATE POLICY "Admins can update projects"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;
CREATE POLICY "Admins can delete projects"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- skills policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published skills" ON public.skills;
CREATE POLICY "Public can view published skills"
  ON public.skills
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage skills" ON public.skills;
CREATE POLICY "Admins can manage skills"
  ON public.skills
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- project_skills policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published project_skills" ON public.project_skills;
CREATE POLICY "Public can view published project_skills"
  ON public.project_skills
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.published = true)
      AND EXISTS (SELECT 1 FROM public.skills s WHERE s.id = skill_id AND s.published = true)
    )
  );

DROP POLICY IF EXISTS "Admins can manage project_skills" ON public.project_skills;
CREATE POLICY "Admins can manage project_skills"
  ON public.project_skills
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- achievements policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published achievements" ON public.achievements;
CREATE POLICY "Public can view published achievements"
  ON public.achievements
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage achievements" ON public.achievements;
CREATE POLICY "Admins can manage achievements"
  ON public.achievements
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- experience policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published experience" ON public.experience;
CREATE POLICY "Public can view published experience"
  ON public.experience
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage experience" ON public.experience;
CREATE POLICY "Admins can manage experience"
  ON public.experience
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- education policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published education" ON public.education;
CREATE POLICY "Public can view published education"
  ON public.education
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage education" ON public.education;
CREATE POLICY "Admins can manage education"
  ON public.education
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- social_links policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published social links" ON public.social_links;
CREATE POLICY "Public can view published social links"
  ON public.social_links
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage social links" ON public.social_links;
CREATE POLICY "Admins can manage social links"
  ON public.social_links
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- contact_submissions policies (NO public anon read or direct anon insert)
-- Backend server.ts writes using SUPABASE_SERVICE_ROLE_KEY after validation
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can read contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can read contact submissions"
  ON public.contact_submissions
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can update contact submissions"
  ON public.contact_submissions
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can delete contact submissions"
  ON public.contact_submissions
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & STORAGE RLS POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'project-thumbnails',
    'project-thumbnails',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'project-screenshots',
    'project-screenshots',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'gameplay-videos',
    'gameplay-videos',
    true,
    52428800,
    ARRAY['video/mp4', 'video/webm']
  ),
  (
    'achievement-certificates',
    'achievement-certificates',
    true,
    10485760,
    ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'profile-images',
    'profile-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published portfolio buckets
DROP POLICY IF EXISTS "Public read portfolio storage assets" ON storage.objects;
CREATE POLICY "Public read portfolio storage assets"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id IN (
      'project-thumbnails',
      'project-screenshots',
      'gameplay-videos',
      'achievement-certificates',
      'profile-images'
    )
  );

-- Strictly restrict uploads, overwrites, and deletes to authorized admins
DROP POLICY IF EXISTS "Admins can upload portfolio storage assets" ON storage.objects;
CREATE POLICY "Admins can upload portfolio storage assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN (
      'project-thumbnails',
      'project-screenshots',
      'gameplay-videos',
      'achievement-certificates',
      'profile-images'
    )
  );

DROP POLICY IF EXISTS "Admins can update portfolio storage assets" ON storage.objects;
CREATE POLICY "Admins can update portfolio storage assets"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    public.is_admin()
    AND bucket_id IN (
      'project-thumbnails',
      'project-screenshots',
      'gameplay-videos',
      'achievement-certificates',
      'profile-images'
    )
  )
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN (
      'project-thumbnails',
      'project-screenshots',
      'gameplay-videos',
      'achievement-certificates',
      'profile-images'
    )
  );

DROP POLICY IF EXISTS "Admins can delete portfolio storage assets" ON storage.objects;
CREATE POLICY "Admins can delete portfolio storage assets"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    public.is_admin()
    AND bucket_id IN (
      'project-thumbnails',
      'project-screenshots',
      'gameplay-videos',
      'achievement-certificates',
      'profile-images'
    )
  );
