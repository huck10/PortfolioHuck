import {
  CREDENTIALS as FALLBACK_CREDENTIALS,
  CredentialItem,
  PROFILE as FALLBACK_PROFILE,
  PROJECTS as FALLBACK_PROJECTS,
  ProjectItem,
  ProjectMediaItem,
  ProjectStatus,
  SKILL_GROUPS as FALLBACK_SKILLS,
  SOCIAL_LINKS as FALLBACK_SOCIALS,
  SkillGroup,
} from '../data/portfolio';
import { resolveMediaUrl, sanitizeHref } from './storage';
import { isSupabaseConfigured, supabase } from './supabase';

export type ProfileData = typeof FALLBACK_PROFILE;

export interface SocialLinkItem {
  label: string;
  handle: string;
  url: string;
  isPlaceholder: boolean;
}

export interface PortfolioBundle {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillGroup[];
  credentials: CredentialItem[];
  socialLinks: SocialLinkItem[];
  source: 'supabase' | 'fallback';
  fetchedAt: number;
}

interface DbProjectRow {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  category:
    | 'Game Development'
    | 'Online Multiplayer Games'
    | 'Self-Commissioned Web Games'
    | 'Web Development'
    | 'Other Projects';
  thumbnail_url: string;
  gallery_images: unknown;
  video_url: string | null;
  technologies: string[] | null;
  keywords: string[] | null;
  role: string;
  responsibilities: string[] | null;
  contributions: string[] | null;
  challenges: string;
  architecture: string[] | null;
  deliverables: string[] | null;
  metrics: unknown;
  aspect: string;
  year: string;
  status_note: string;
  github_url: string | null;
  github_label: string;
  demo_url: string | null;
  demo_label: string;
  status: ProjectStatus;
  featured: boolean;
}

interface DbSkillRow {
  id: string;
  name: string;
  category: string;
  category_index: string;
  category_summary: string;
  applied_focus: string;
  context: string;
  related_project_slugs: string[] | null;
  icon: string | null;
  display_order: number;
}

interface DbAchievementRow {
  id: string;
  title: string;
  description: string;
  organization: string;
  location: string;
  date: string;
  sort_order: number;
  details: string[] | null;
  certificate_url: string | null;
  certificate_label: string | null;
  placeholder_tag: string;
}

interface DbExperienceRow {
  id: string;
  position: string;
  organization: string;
  description: string;
  location: string;
  details: string[] | null;
  reference_url: string | null;
  reference_label: string | null;
  start_date: string;
  end_date: string | null;
  sort_order: number;
  placeholder_tag: string;
}

interface DbEducationRow {
  id: string;
  institution: string;
  degree: string;
  major: string | null;
  description: string;
  location: string;
  details: string[] | null;
  certificate_url: string | null;
  certificate_label: string | null;
  start_date: string;
  end_date: string | null;
  sort_order: number;
  placeholder_tag: string;
}

interface DbSocialRow {
  id: string;
  platform: string;
  handle: string;
  url: string | null;
  is_placeholder: boolean;
}

let inFlightFetch: Promise<PortfolioBundle> | null = null;

function mapGalleryItems(raw: unknown, fallbackThumb: string, title: string): ProjectMediaItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry, idx) => {
      if (typeof entry === 'string') {
        const src = resolveMediaUrl(entry, 'project-screenshots') || fallbackThumb;
        return {
          id: `media-${idx}`,
          src,
          alt: `${title} screenshot ${idx + 1}`,
          caption: `Screenshot ${idx + 1}`,
          kind: 'screenshot' as const,
        };
      }
      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, unknown>;
        const rawSrc = typeof obj.src === 'string' ? obj.src : '';
        const kind =
          obj.kind === 'cover' || obj.kind === 'preview' || obj.kind === 'screenshot'
            ? obj.kind
            : 'screenshot';
        const bucket = kind === 'cover' ? 'project-thumbnails' : 'project-screenshots';
        const src = resolveMediaUrl(rawSrc, bucket) || fallbackThumb;
        return {
          id: typeof obj.id === 'string' ? obj.id : `media-${idx}`,
          src,
          alt: typeof obj.alt === 'string' ? obj.alt : `${title} media`,
          caption: typeof obj.caption === 'string' ? obj.caption : title,
          kind,
          previewNote: typeof obj.previewNote === 'string' ? obj.previewNote : undefined,
        };
      }
      return null;
    })
    .filter((item): item is ProjectMediaItem => Boolean(item && item.src));
}

function mapMetrics(raw: unknown): { label: string; value: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { label: string; value: string } =>
        Boolean(item && typeof item === 'object' && 'label' in item && 'value' in item)
    )
    .map((item) => ({
      label: String(item.label),
      value: String(item.value),
    }));
}

function mapProfileRow(row: Record<string, unknown> | null): ProfileData {
  if (!row) return FALLBACK_PROFILE;

  const aboutText = typeof row.about === 'string' ? row.about : '';
  const paragraphs = aboutText
    ? aboutText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : FALLBACK_PROFILE.about.paragraphs;

  const rawEdu =
    row.education_summary && typeof row.education_summary === 'object'
      ? (row.education_summary as Record<string, string>)
      : null;

  const rawSpec =
    row.specialization && typeof row.specialization === 'object'
      ? (row.specialization as Record<string, string>)
      : null;

  const heroMetrics = mapMetrics(row.hero_metrics);

  return {
    ...FALLBACK_PROFILE,
    brandName: (row.brand_name as string) || (row.name as string) || FALLBACK_PROFILE.brandName,
    fullName: (row.name as string) || FALLBACK_PROFILE.fullName,
    roleTitle: (row.professional_title as string) || FALLBACK_PROFILE.roleTitle,
    headline: (row.headline as string) || FALLBACK_PROFILE.headline,
    intro: (row.introduction as string) || FALLBACK_PROFILE.intro,
    location: (row.location as string) || FALLBACK_PROFILE.location,
    availability: (row.availability as string) || FALLBACK_PROFILE.availability,
    email: (row.email as string) || FALLBACK_PROFILE.email,
    phone: (row.phone as string) || FALLBACK_PROFILE.phone,
    resumeUrl:
      resolveMediaUrl(row.resume_url as string, 'achievement-certificates') ||
      FALLBACK_PROFILE.resumeUrl,
    heroImage:
      resolveMediaUrl(row.hero_image as string, 'profile-images') || FALLBACK_PROFILE.heroImage,
    heroImageAlt: (row.hero_image_alt as string) || FALLBACK_PROFILE.heroImageAlt,
    heroCaption: (row.hero_caption as string) || FALLBACK_PROFILE.heroCaption,
    heroCaptionSub: (row.hero_caption_sub as string) || FALLBACK_PROFILE.heroCaptionSub,
    heroMetrics: heroMetrics.length > 0 ? heroMetrics : FALLBACK_PROFILE.heroMetrics,
    about: {
      portrait:
        resolveMediaUrl(row.profile_image as string, 'profile-images') ||
        FALLBACK_PROFILE.about.portrait,
      portraitAlt: (row.profile_image_alt as string) || FALLBACK_PROFILE.about.portraitAlt,
      portraitCaption:
        (row.profile_image_caption as string) || FALLBACK_PROFILE.about.portraitCaption,
      lead: (row.about_lead as string) || FALLBACK_PROFILE.about.lead,
      paragraphs,
      education: {
        degree: rawEdu?.degree || FALLBACK_PROFILE.about.education.degree,
        major: rawEdu?.major || FALLBACK_PROFILE.about.education.major,
        institution: rawEdu?.institution || FALLBACK_PROFILE.about.education.institution,
        period: rawEdu?.period || FALLBACK_PROFILE.about.education.period,
        secondaryDegree:
          rawEdu?.secondaryDegree || FALLBACK_PROFILE.about.education.secondaryDegree,
        secondaryInstitution:
          rawEdu?.secondaryInstitution || FALLBACK_PROFILE.about.education.secondaryInstitution,
        secondaryPeriod:
          rawEdu?.secondaryPeriod || FALLBACK_PROFILE.about.education.secondaryPeriod,
      },
      specialization: {
        primary: rawSpec?.primary || FALLBACK_PROFILE.about.specialization.primary,
        secondary: rawSpec?.secondary || FALLBACK_PROFILE.about.specialization.secondary,
        interests: rawSpec?.interests || FALLBACK_PROFILE.about.specialization.interests,
      },
    },
  };
}

function mapProjects(rows: DbProjectRow[]): ProjectItem[] {
  return rows.map((row) => {
    const thumb = resolveMediaUrl(row.thumbnail_url, 'project-thumbnails');
    const videoUrl = resolveMediaUrl(row.video_url, 'gameplay-videos') || undefined;
    const gallery = mapGalleryItems(row.gallery_images, thumb, row.title);

    return {
      id: row.slug || row.id,
      title: row.title,
      subtitle: row.subtitle,
      category: row.category,
      year: row.year,
      featured: Boolean(row.featured),
      status: row.status,
      statusNote: row.status_note,
      role: row.role,
      summary: row.description,
      challenge: row.challenges,
      responsibilities: row.responsibilities ?? [],
      contributions: row.contributions ?? [],
      architecture: row.architecture ?? [],
      technologies: row.technologies ?? [],
      keywords: row.keywords ?? [],
      deliverables: row.deliverables ?? [],
      image: thumb,
      imageAlt: `${row.title} visual preview`,
      aspect: row.aspect === '4:3' ? '4:3' : '16:9',
      videoUrl,
      gallery,
      metrics: mapMetrics(row.metrics),
      links: {
        liveLabel: row.demo_label || 'Live Demo',
        liveUrl: sanitizeHref(row.demo_url),
        githubLabel: row.github_label || 'View GitHub',
        githubUrl: sanitizeHref(row.github_url),
      },
    };
  });
}

function mapSkills(rows: DbSkillRow[]): SkillGroup[] {
  const groups = new Map<string, SkillGroup>();

  for (const row of rows) {
    const existing = groups.get(row.category);
    const skillEntry = {
      name: row.name,
      context: row.context,
      relatedProjectIds: row.related_project_slugs ?? [],
    };

    if (existing) {
      existing.items.push(skillEntry);
    } else {
      groups.set(row.category, {
        index: row.category_index || String(groups.size + 1).padStart(2, '0'),
        category: row.category,
        summary: row.category_summary,
        appliedFocus: row.applied_focus,
        items: [skillEntry],
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) => a.index.localeCompare(b.index));
}

function mapCredentials(
  achievements: DbAchievementRow[],
  experience: DbExperienceRow[],
  education: DbEducationRow[]
): CredentialItem[] {
  const mappedAchievements: CredentialItem[] = achievements.map((a) => ({
    id: `ach-${a.id}`,
    year: a.date,
    sortOrder: Number(a.sort_order) || 0,
    type: 'Awards & Honors',
    title: a.title,
    organization: a.organization,
    location: a.location,
    outcome: a.description,
    details: a.details ?? [],
    certificateLabel: a.certificate_label ?? undefined,
    certificateUrl:
      sanitizeHref(resolveMediaUrl(a.certificate_url, 'achievement-certificates')) ??
      sanitizeHref(a.certificate_url),
    placeholderTag: a.placeholder_tag,
  }));

  const mappedExperience: CredentialItem[] = experience.map((e) => ({
    id: `exp-${e.id}`,
    year: e.end_date ? `${e.start_date} to ${e.end_date}` : `${e.start_date} to Present`,
    sortOrder: Number(e.sort_order) || 0,
    type: 'Experience',
    title: e.position,
    organization: e.organization,
    location: e.location,
    outcome: e.description,
    details: e.details ?? [],
    certificateLabel: e.reference_label ?? undefined,
    certificateUrl: sanitizeHref(e.reference_url),
    placeholderTag: e.placeholder_tag,
  }));

  const mappedEducation: CredentialItem[] = education.map((ed) => ({
    id: `edu-${ed.id}`,
    year: ed.end_date ? `${ed.start_date} to ${ed.end_date}` : ed.start_date,
    sortOrder: Number(ed.sort_order) || 0,
    type: 'Education & Certificates',
    title: ed.major ? `${ed.degree} (${ed.major})` : ed.degree,
    organization: ed.institution,
    location: ed.location,
    outcome: ed.description,
    details: ed.details ?? [],
    certificateLabel: ed.certificate_label ?? undefined,
    certificateUrl:
      sanitizeHref(resolveMediaUrl(ed.certificate_url, 'achievement-certificates')) ??
      sanitizeHref(ed.certificate_url),
    placeholderTag: ed.placeholder_tag,
  }));

  return [...mappedAchievements, ...mappedExperience, ...mappedEducation].sort(
    (a, b) => b.sortOrder - a.sortOrder
  );
}

function mapSocialLinks(rows: DbSocialRow[]): SocialLinkItem[] {
  return rows.map((row) => ({
    label: row.platform,
    handle: row.handle,
    url: sanitizeHref(row.url) ?? '',
    isPlaceholder: Boolean(row.is_placeholder) || !row.url,
  }));
}

export function getFallbackPortfolioBundle(): PortfolioBundle {
  return {
    profile: FALLBACK_PROFILE,
    projects: FALLBACK_PROJECTS,
    skills: FALLBACK_SKILLS,
    credentials: FALLBACK_CREDENTIALS,
    socialLinks: FALLBACK_SOCIALS,
    source: 'fallback',
    fetchedAt: Date.now(),
  };
}

/**
 * Queries all public portfolio tables in a single parallel batch, deduplicating
 * overlapping calls so components never fire redundant Supabase requests.
 */
export async function fetchPortfolioData(options?: {
  forceRefresh?: boolean;
}): Promise<PortfolioBundle> {
  if (!isSupabaseConfigured || !supabase) {
    return getFallbackPortfolioBundle();
  }

  if (inFlightFetch && !options?.forceRefresh) {
    return inFlightFetch;
  }

  const client = supabase;
  const run = async (): Promise<PortfolioBundle> => {
    const [profileRes, projectsRes, skillsRes, achievementsRes, experienceRes, educationRes, socialRes] =
      await Promise.all([
        client.from('profile').select('*').limit(1).maybeSingle(),
        client
          .from('projects')
          .select('*')
          .eq('published', true)
          .order('featured', { ascending: false })
          .order('display_order', { ascending: true }),
        client
          .from('skills')
          .select('*')
          .eq('published', true)
          .order('category_index', { ascending: true })
          .order('display_order', { ascending: true }),
        client
          .from('achievements')
          .select('*')
          .eq('published', true)
          .order('display_order', { ascending: true }),
        client
          .from('experience')
          .select('*')
          .eq('published', true)
          .order('display_order', { ascending: true }),
        client
          .from('education')
          .select('*')
          .eq('published', true)
          .order('display_order', { ascending: true }),
        client
          .from('social_links')
          .select('*')
          .eq('published', true)
          .order('display_order', { ascending: true }),
      ]);

    const firstError =
      profileRes.error ||
      projectsRes.error ||
      skillsRes.error ||
      achievementsRes.error ||
      experienceRes.error ||
      educationRes.error ||
      socialRes.error;

    if (firstError) {
      throw new Error(firstError.message);
    }

    return {
      profile: mapProfileRow((profileRes.data as Record<string, unknown> | null) ?? null),
      projects: mapProjects((projectsRes.data as DbProjectRow[] | null) ?? []),
      skills: mapSkills((skillsRes.data as DbSkillRow[] | null) ?? []),
      credentials: mapCredentials(
        (achievementsRes.data as DbAchievementRow[] | null) ?? [],
        (experienceRes.data as DbExperienceRow[] | null) ?? [],
        (educationRes.data as DbEducationRow[] | null) ?? []
      ),
      socialLinks: mapSocialLinks((socialRes.data as DbSocialRow[] | null) ?? []),
      source: 'supabase',
      fetchedAt: Date.now(),
    };
  };

  inFlightFetch = run().finally(() => {
    inFlightFetch = null;
  });

  return inFlightFetch;
}

export interface ContactSubmissionPayload {
  name: string;
  email: string;
  subject: string;
  scope: string;
  message: string;
}

export interface ContactSubmissionResult {
  ok: boolean;
  persisted: boolean;
  emailed: boolean;
  message: string;
}

export async function submitContactInquiry(
  payload: ContactSubmissionPayload
): Promise<ContactSubmissionResult> {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => null)) as
    | { ok?: boolean; persisted?: boolean; emailed?: boolean; message?: string; error?: string }
    | null;

  if (!response.ok || !data?.ok) {
    throw new Error(
      data?.error ||
        (response.status === 404 || response.status === 405
          ? 'The contact API endpoint is not deployed on this host yet. Please use Open in Gmail or Copy draft below.'
          : 'Unable to submit inquiry. Please try again.')
    );
  }

  return {
    ok: true,
    persisted: Boolean(data.persisted),
    emailed: Boolean(data.emailed),
    message: data.message || 'Inquiry received and validated.',
  };
}
