import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  FolderKanban,
  Hammer,
  MessageSquare,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { InteractiveGameCover } from './InteractiveGameCover';
import { GitHubActivityTile } from './GitHubActivityTile';
import { MagneticButton } from './MagneticButton';
import { AnimatedCounter } from './AnimatedCounter';
import type { PageId } from './ProfileRail';

interface BentoHomeProps {
  onNavigate: (page: PageId) => void;
  onOpenProject: (projectId: string) => void;
  onFilterProjectsByTech: (tech: string) => void;
  onCopyEmail: () => void;
  emailCopied: boolean;
}

const DAILY_DRIVERS = [
  'Unity',
  'C#',
  'C++',
  'Autodesk Maya',
  'MediaPipe',
  'Python',
  'TypeScript',
  'React',
  'SQL',
  'Supabase',
  'Git',
  'Game Design',
  'UI/UX',
];

const CARD_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 26,
};

const BENTO_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.04,
    },
  },
};

const BENTO_ITEM = {
  hidden: { opacity: 0, y: 14, scale: 0.99 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.36,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function BentoHome({
  onNavigate,
  onOpenProject,
  onFilterProjectsByTech,
  onCopyEmail,
  emailCopied,
}: BentoHomeProps) {
  const { data } = usePortfolio();
  const profile = data.profile;
  const projects = data.projects;
  const credentials = data.credentials;
  const skills = data.skills;

  const spotlightPool = useMemo(() => {
    const preferredOrder = ['daldal', 'my-signpal', 'tabi-tabi-po', 'get-iced'];
    const picked = preferredOrder
      .map((id) => projects.find((p) => p.id === id))
      .filter((p): p is (typeof projects)[number] => Boolean(p));
    if (picked.length > 0) return picked;
    const featured = projects.filter((p) => p.featured);
    return featured.length > 0 ? featured : projects.slice(0, 4);
  }, [projects]);

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (spotlightPool.length < 2 || spotlightPaused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % spotlightPool.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [spotlightPool.length, spotlightPaused, shouldReduceMotion]);

  const spotlight = spotlightPool[spotlightIdx % Math.max(spotlightPool.length, 1)] ?? projects[0];
  const inDevProject = projects.find((p) => p.status === 'In Development') ?? null;
  const reelProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    const rest = projects.filter((p) => !p.featured);
    return [...featured, ...rest].slice(0, 7);
  }, [projects]);
  const topAward = credentials[0];
  const headlineWords = useMemo(() => profile.headline.split(' '), [profile.headline]);

  return (
    <div className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-5">
      {/* Top Hero Header Row with word-mask reveal and magnetic CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-2"
      >
        <div className="space-y-2 max-w-2xl">
          <h2 className="text-[clamp(1.9rem,3.6vw,3.15rem)] font-bold tracking-[-0.035em] leading-[1.05] text-[var(--navy)]">
            {headlineWords.map((word, idx) => (
              <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-[0.04em]">
                <motion.span
                  className="inline-block"
                  initial={shouldReduceMotion ? { y: 0, opacity: 1 } : { y: '105%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.48,
                    delay: Math.min(idx * 0.045, 0.36),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h2>
          <p className="text-[14.5px] sm:text-[15.5px] text-[var(--muted)] leading-[1.6] max-w-[60ch]">
            {profile.intro}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <MagneticButton
            onClick={() => onNavigate('contact')}
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer shadow-[0_10px_24px_-10px_rgba(var(--accent-rgb),0.55)]"
          >
            <span>Get in Touch</span>
            <ArrowRight className="w-4 h-4" />
          </MagneticButton>

          <MagneticButton
            onClick={() => onNavigate('resume')}
            strength={0.18}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--white)] border border-[var(--line)] text-[var(--navy)] text-sm font-medium hover:border-[var(--line-strong)] transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[var(--accent-ink)]" />
            <span>Resume</span>
          </MagneticButton>
        </div>
      </motion.div>

      {/* Main Bento Grid with staggered entrance */}
      <motion.div
        variants={BENTO_CONTAINER}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4"
      >
        {/* Interactive Daily Drivers Marquee Strip — click any chip to filter Projects */}
        <motion.div
          variants={BENTO_ITEM}
          className="bento-card md:col-span-2 xl:col-span-12 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 overflow-hidden"
        >
          <div className="shrink-0 pr-3 sm:border-r sm:border-[var(--line)]">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
              Daily drivers
            </p>
            <p className="text-xs text-[var(--muted)] mt-0.5">Click a tool to filter builds</p>
          </div>
          <div className="marquee-wrap flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
            <div className="marquee-track flex items-center gap-2">
              {[...DAILY_DRIVERS, ...DAILY_DRIVERS].map((tool, i) => (
                <button
                  key={`${tool}-${i}`}
                  type="button"
                  onClick={() => onFilterProjectsByTech(tool)}
                  title={`Filter projects using ${tool}`}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--cream)] border border-[var(--line)] text-xs font-medium text-[var(--navy)] hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {tool}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Left Tall Feature Tile: Barlin Street Render + 3D Diorama link */}
        <motion.button
          variants={BENTO_ITEM}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={CARD_SPRING}
          type="button"
          onClick={() => onNavigate('diorama')}
          className="bento-card bento-card-interactive md:col-span-1 xl:col-span-5 xl:row-span-2 p-4 flex flex-col justify-between text-left group cursor-pointer overflow-hidden min-h-[340px]"
        >
          <div className="relative flex-1 rounded-[15px] overflow-hidden bg-[var(--cream)] border border-[var(--line)] min-h-[230px]">
            <img
              src={profile.heroImage}
              alt={profile.heroImageAlt}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/12 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider opacity-85">
                  Interactive 3D
                </p>
                <p className="text-base font-bold leading-snug">{profile.heroCaption}</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/90 text-[#0B1E3F] grid place-items-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-bold text-[var(--navy)] flex items-center gap-2">
                <Box className="w-4 h-4 text-[var(--accent-ink)]" />
                <span>3D Blockout Diorama</span>
              </p>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Porta Mariae → Plaza Barlin · Orbit, Sound SFX, Lit / Wireframe
              </p>
            </div>
            <span className="text-xs font-semibold text-[var(--accent-ink)] shrink-0">
              Open →
            </span>
          </div>
        </motion.button>

        {/* Projects Reel Tile */}
        <motion.button
          variants={BENTO_ITEM}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={CARD_SPRING}
          type="button"
          onClick={() => onNavigate('projects')}
          className="bento-card bento-card-interactive md:col-span-1 xl:col-span-4 p-5 flex flex-col justify-between text-left group cursor-pointer overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5" />
                <span><AnimatedCounter value={projects.length} /> Builds</span>
              </p>
              <h3 className="text-lg font-bold text-[var(--navy)] mt-1">Projects</h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                Unity games, hand-tracking apps, and web systems.
              </p>
            </div>
            <span className="w-8 h-8 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <div className="mt-4 overflow-hidden rounded-[12px] [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="reel-track flex gap-2.5">
              {[...reelProjects, ...reelProjects].map((proj, idx) => (
                <div
                  key={`${proj.id}-${idx}`}
                  className="w-28 h-[72px] rounded-[10px] overflow-hidden border border-[var(--line)] shrink-0"
                >
                  <InteractiveGameCover
                    projectId={proj.id}
                    src={proj.image}
                    alt={proj.title}
                    fallbackTitle={proj.title}
                    variant="reel"
                    fit="cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </motion.button>

        {/* Interactive Flagship Spotlight Switcher */}
        {spotlight && (
          <motion.div
            variants={BENTO_ITEM}
            onMouseEnter={() => setSpotlightPaused(true)}
            onMouseLeave={() => setSpotlightPaused(false)}
            className="bento-card bento-card-interactive md:col-span-1 xl:col-span-3 p-5 flex flex-col justify-between text-left group"
          >
            <div className="flex items-center justify-between gap-2 relative z-10">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
                Spotlight · {spotlight.year}
              </span>
              {spotlightPool.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIdx((prev) => (prev - 1 + spotlightPool.length) % spotlightPool.length)
                    }
                    aria-label="Previous spotlight project"
                    className="tactile-press w-7 h-7 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIdx((prev) => (prev + 1) % spotlightPool.length)
                    }
                    aria-label="Next spotlight project"
                    className="tactile-press w-7 h-7 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenProject(spotlight.id)}
              className="relative z-10 my-3 block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-[12px]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={spotlight.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3"
                >
                  <div className="rounded-[12px] overflow-hidden border border-[var(--line)] aspect-[16/9]">
                    <InteractiveGameCover
                      projectId={spotlight.id}
                      src={spotlight.image}
                      alt={spotlight.imageAlt}
                      fallbackTitle={spotlight.title}
                      variant="featured"
                      priority
                    />
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[var(--navy)] group-hover:text-[var(--accent-ink)] transition-colors truncate">
                        {spotlight.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-1">
                        {spotlight.subtitle}
                      </p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </button>

            {spotlightPool.length > 1 && (
              <div className="relative z-10 flex items-center gap-1.5 pt-1">
                {spotlightPool.map((item, i) => {
                  const active = i === spotlightIdx % spotlightPool.length;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSpotlightIdx(i)}
                      aria-label={`Spotlight ${item.title}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-5 bg-[var(--accent)]'
                          : 'w-1.5 bg-[var(--line-strong)] hover:bg-[var(--muted)]'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* Skills & Focus Tile */}
        <motion.button
          variants={BENTO_ITEM}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={CARD_SPRING}
          type="button"
          onClick={() => onNavigate('skills')}
          className="bento-card bento-card-interactive md:col-span-1 xl:col-span-4 p-5 flex flex-col justify-between text-left group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                <span><AnimatedCounter value={skills.length} /> Disciplines</span>
              </p>
              <h3 className="text-lg font-bold text-[var(--navy)] mt-1">Skills &amp; Stack</h3>
            </div>
            <span className="w-8 h-8 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.flatMap((g) => g.items.slice(0, 2)).slice(0, 6).map((item) => (
              <span
                key={item.name}
                className="px-2.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--line)] text-[11.5px] font-medium text-[var(--navy)]"
              >
                {item.name}
              </span>
            ))}
          </div>
        </motion.button>

        {/* Awards & Recognition Tile */}
        <motion.button
          variants={BENTO_ITEM}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={CARD_SPRING}
          type="button"
          onClick={() => onNavigate('awards')}
          className="bento-card bento-card-interactive md:col-span-1 xl:col-span-3 p-5 flex flex-col justify-between text-left group cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Recognition</span>
            </span>
            <span className="w-8 h-8 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <div className="mt-4">
            <p className="text-sm font-bold text-[var(--navy)] leading-snug">
              {topAward?.title ?? 'Young Creatives Challenge S3'}
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">
              {topAward?.outcome ?? 'Semifinalist — Game Development'}
            </p>
            <p className="text-[11px] font-mono text-[var(--muted)] mt-2">
              <AnimatedCounter value={credentials.length} /> timeline entries →
            </p>
          </div>
        </motion.button>

        {/* Bottom Row: About Card */}
        <motion.button
          variants={BENTO_ITEM}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.985 }}
          transition={CARD_SPRING}
          type="button"
          onClick={() => onNavigate('about')}
          className="bento-card bento-card-interactive md:col-span-1 xl:col-span-6 p-5 flex items-center gap-4 text-left group cursor-pointer"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[14px] overflow-hidden border border-[var(--line)] bg-[#141416] shrink-0">
            <img
              src={profile.about.portrait}
              alt={profile.about.portraitAlt}
              className="w-full h-full object-cover object-[50%_30%] scale-[1.2] transition-transform duration-500 group-hover:scale-[1.26]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
              About &amp; Education
            </p>
            <h3 className="text-base sm:text-lg font-bold text-[var(--navy)] mt-0.5 truncate">
              {profile.about.education.degree}
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">
              {profile.about.education.institution} ({profile.about.education.period})
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </motion.button>

        {/* Bottom Row: Contact Card with instant Copy Email action */}
        <motion.div
          variants={BENTO_ITEM}
          className="bento-card bento-card-interactive md:col-span-1 xl:col-span-6 p-5 flex items-center justify-between gap-4 text-left group"
        >
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="min-w-0 flex-1 text-left cursor-pointer"
          >
            <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Contact</span>
            </p>
            <h3 className="text-base sm:text-lg font-bold text-[var(--navy)] mt-0.5 group-hover:text-[var(--accent-ink)] transition-colors">
              Open for internships &amp; game/web projects
            </h3>
            <p className="text-xs font-mono text-[var(--muted)] mt-1 truncate">
              {profile.email}
            </p>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onCopyEmail}
              title={emailCopied ? 'Copied!' : 'Copy email'}
              aria-label="Copy email address"
              className="w-9 h-9 rounded-full bg-[var(--cream)] border border-[var(--line)] grid place-items-center text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
            >
              {emailCopied ? (
                <Check className="w-4 h-4 text-[var(--success)]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigate('contact')}
              aria-label="Open Contact page"
              className="w-9 h-9 rounded-full bg-[var(--accent)] text-white grid place-items-center hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
        {/* Currently Building — Real In-Development Project & Breakdown Metrics */}
        {inDevProject && (
          <motion.button
            variants={BENTO_ITEM}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            transition={CARD_SPRING}
            type="button"
            onClick={() => onOpenProject(inDevProject.id)}
            className="bento-card bento-card-interactive md:col-span-2 xl:col-span-12 p-5 flex flex-col md:flex-row md:items-center gap-5 text-left group cursor-pointer"
          >
            <div className="w-full md:w-44 aspect-[16/9] rounded-[13px] overflow-hidden border border-[var(--line)] shrink-0">
              <InteractiveGameCover
                projectId={inDevProject.id}
                src={inDevProject.image}
                alt={inDevProject.imageAlt}
                fallbackTitle={inDevProject.title}
                variant="card"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
                  <Hammer className="w-3.5 h-3.5" />
                  <span>Currently Building</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--accent)]/12 text-[var(--accent-ink)] text-[10.5px] font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                  {inDevProject.status}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[var(--navy)] group-hover:text-[var(--accent-ink)] transition-colors">
                  {inDevProject.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[var(--muted)] mt-0.5 line-clamp-2">
                  {inDevProject.subtitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap md:flex-nowrap items-center gap-3 shrink-0">
              {inDevProject.metrics.slice(0, 2).map((m) => (
                <div
                  key={m.label}
                  className="px-3.5 py-2 rounded-[12px] bg-[var(--cream)] border border-[var(--line)]"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    {m.label}
                  </p>
                  <p className="font-mono text-xs font-semibold text-[var(--navy)] mt-0.5">
                    {m.value}
                  </p>
                </div>
              ))}
              <span className="w-9 h-9 rounded-full bg-[var(--tint)] grid place-items-center text-[var(--navy)] group-hover:bg-[var(--accent)] group-hover:text-white transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </motion.button>
        )}

        {/* Live GitHub Public Activity */}
        <motion.div variants={BENTO_ITEM} className="md:col-span-2 xl:col-span-12">
          <GitHubActivityTile />
        </motion.div>
      </motion.div>
    </div>
  );
}
