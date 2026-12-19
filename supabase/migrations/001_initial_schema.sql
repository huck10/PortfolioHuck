-- ============================================================================
-- 001_initial_schema.sql
-- Portfolio Database Schema (PostgreSQL / Supabase)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Automatic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- Admin Allowlist (Used by PostgreSQL RLS policies for Dashboard & Storage)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- Profile (Singleton row for Hero, About, and Contact metadata)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key boolean NOT NULL DEFAULT true UNIQUE CHECK (singleton_key = true),
  name text NOT NULL,
  brand_name text NOT NULL DEFAULT '',
  professional_title text NOT NULL,
  headline text NOT NULL DEFAULT '',
  introduction text NOT NULL,
  about text NOT NULL,
  about_lead text NOT NULL DEFAULT '',
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  location text NOT NULL,
  availability text NOT NULL DEFAULT '',
  resume_url text NOT NULL DEFAULT '',
  profile_image text NOT NULL DEFAULT '',
  profile_image_alt text NOT NULL DEFAULT '',
  profile_image_caption text NOT NULL DEFAULT '',
  hero_image text NOT NULL DEFAULT '',
  hero_image_alt text NOT NULL DEFAULT '',
  hero_caption text NOT NULL DEFAULT '',
  hero_caption_sub text NOT NULL DEFAULT '',
  hero_metrics jsonb NOT NULL DEFAULT '[]'::jsonb,
  education_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  specialization jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profile_updated_at ON public.profile;
CREATE TRIGGER trg_profile_updated_at
  BEFORE UPDATE ON public.profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Projects
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  subtitle text NOT NULL DEFAULT '',
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('Game Development', 'Self-Commissioned Web Games', 'Web Development', 'Other Projects')),
  thumbnail_url text NOT NULL DEFAULT '',
  gallery_images jsonb NOT NULL DEFAULT '[]'::jsonb,
  video_url text,
  technologies text[] NOT NULL DEFAULT '{}',
  keywords text[] NOT NULL DEFAULT '{}',
  role text NOT NULL DEFAULT '',
  responsibilities text[] NOT NULL DEFAULT '{}',
  contributions text[] NOT NULL DEFAULT '{}',
  challenges text NOT NULL DEFAULT '',
  architecture text[] NOT NULL DEFAULT '{}',
  deliverables text[] NOT NULL DEFAULT '{}',
  metrics jsonb NOT NULL DEFAULT '[]'::jsonb,
  aspect text NOT NULL DEFAULT '16:9' CHECK (aspect IN ('16:9', '4:3')),
  year text NOT NULL DEFAULT '',
  status_note text NOT NULL DEFAULT '',
  github_url text,
  github_label text NOT NULL DEFAULT 'View GitHub',
  demo_url text,
  demo_label text NOT NULL DEFAULT 'Live Demo',
  status text NOT NULL DEFAULT 'Completed' CHECK (status IN ('Completed', 'In Development', 'Concept')),
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON public.projects (published, featured DESC, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_projects_category
  ON public.projects (category);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Skills
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  category_index text NOT NULL DEFAULT '01',
  category_summary text NOT NULL DEFAULT '',
  applied_focus text NOT NULL DEFAULT '',
  context text NOT NULL DEFAULT '',
  related_project_slugs text[] NOT NULL DEFAULT '{}',
  icon text,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category, name)
);

CREATE INDEX IF NOT EXISTS idx_skills_order
  ON public.skills (published, category_index ASC, display_order ASC);

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Optional normalized many-to-many join between Projects and Skills
CREATE TABLE IF NOT EXISTS public.project_skills (
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, skill_id)
);

-- ----------------------------------------------------------------------------
-- Achievements
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  organization text NOT NULL,
  location text NOT NULL DEFAULT '',
  date text NOT NULL,
  sort_order numeric NOT NULL DEFAULT 0,
  details text[] NOT NULL DEFAULT '{}',
  certificate_url text,
  certificate_label text,
  placeholder_tag text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_achievements_order
  ON public.achievements (published, display_order ASC);

DROP TRIGGER IF EXISTS trg_achievements_updated_at ON public.achievements;
CREATE TRIGGER trg_achievements_updated_at
  BEFORE UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Experience
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  position text NOT NULL,
  organization text NOT NULL,
  description text NOT NULL,
  location text NOT NULL DEFAULT '',
  details text[] NOT NULL DEFAULT '{}',
  reference_url text,
  reference_label text,
  start_date text NOT NULL,
  end_date text,
  sort_order numeric NOT NULL DEFAULT 0,
  placeholder_tag text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_experience_order
  ON public.experience (published, display_order ASC);

DROP TRIGGER IF EXISTS trg_experience_updated_at ON public.experience;
CREATE TRIGGER trg_experience_updated_at
  BEFORE UPDATE ON public.experience
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Education
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution text NOT NULL,
  degree text NOT NULL,
  major text,
  description text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  details text[] NOT NULL DEFAULT '{}',
  certificate_url text,
  certificate_label text,
  start_date text NOT NULL,
  end_date text,
  sort_order numeric NOT NULL DEFAULT 0,
  placeholder_tag text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_education_order
  ON public.education (published, display_order ASC);

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Social Links
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL UNIQUE,
  handle text NOT NULL DEFAULT '',
  url text,
  is_placeholder boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_links_order
  ON public.social_links (published, display_order ASC);

DROP TRIGGER IF EXISTS trg_social_links_updated_at ON public.social_links;
CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Contact Submissions (Private — Written via server.ts service_role, read by Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 200),
  scope text NOT NULL DEFAULT 'General',
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 5000),
  ip_hash text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_created
  ON public.contact_submissions (created_at DESC);
