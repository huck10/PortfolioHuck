import { useMemo, useState } from 'react';
import { Award, Download, ExternalLink, FileText, GraduationCap, Printer, Wrench } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { formatCategoryLabel } from '../data/portfolio';
import { ScrollReveal } from './ScrollReveal';

type RoleFocus = 'all' | 'game' | 'web';

export function ResumePage() {
  const { data } = usePortfolio();
  const profile = data.profile;
  const resumeUrl = profile.resumeUrl;
  const [viewMode, setViewMode] = useState<'preview' | 'summary'>('preview');
  const [roleFocus, setRoleFocus] = useState<RoleFocus>('all');

  const awards = data.credentials.filter((c) => c.type === 'Awards & Honors');
  const experience = data.credentials.filter((c) => c.type === 'Experience');

  const filteredSkills = useMemo(() => {
    if (roleFocus === 'all') return data.skills;
    const gameTerms = ['unity', 'c#', 'c++', 'maya', '3d', 'game', 'mediapipe', 'python', 'design', 'ui/ux', 'blender'];
    const webTerms = ['react', 'typescript', 'javascript', 'html', 'css', 'tailwind', 'sql', 'supabase', 'git', 'web', 'node', 'python', 'ui/ux'];
    const terms = roleFocus === 'game' ? gameTerms : webTerms;

    return data.skills
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const hay = `${group.category} ${item.name}`.toLowerCase();
          return terms.some((t) => hay.includes(t));
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [data.skills, roleFocus]);

  const highlightedProjects = useMemo(() => {
    return data.projects
      .filter((p) => {
        if (roleFocus === 'game') {
          return (
            p.category === 'Game Development' ||
            p.category === 'Online Multiplayer Games' ||
            p.category === 'Self-Commissioned Web Games'
          );
        }
        if (roleFocus === 'web') {
          return p.category === 'Web Development' || p.category === 'Self-Commissioned Web Games';
        }
        return p.featured;
      })
      .slice(0, 5);
  }, [data.projects, roleFocus]);

  return (
    <section
      id="resume"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
            Curriculum Vitae
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
            Resume
          </h2>
          <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
            Preview my latest PDF CV or switch to Summary mode to tailor the view for <span className="font-semibold text-[var(--navy)]">Game Dev</span> or <span className="font-semibold text-[var(--navy)]">Web Dev</span> roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 rounded-full bg-[var(--paper)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              aria-pressed={viewMode === 'preview'}
              className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              PDF View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('summary')}
              aria-pressed={viewMode === 'summary'}
              className={`h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'summary'
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              Summary
            </button>
          </div>

          {viewMode === 'summary' && (
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-semibold text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
              <span>Print</span>
            </button>
          )}

          {resumeUrl && (
            <>
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-semibold text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                <span>Open</span>
              </a>
              <a
                href={resumeUrl}
                download="Karl-Christian-Balaton-Resume.pdf"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors shadow-[0_10px_22px_-10px_rgba(var(--accent-rgb),0.55)]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>
            </>
          )}
        </div>
      </ScrollReveal>

      {viewMode === 'preview' ? (
        <motion.div
          key="pdf-view"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="bento-card overflow-hidden"
        >
          {resumeUrl ? (
            <div className="flex flex-col">
              <div className="px-5 py-3 bg-[var(--tint)] border-b border-[var(--line)] flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-2 font-mono text-[var(--navy)] truncate">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0" />
                  <span className="truncate">Karl-Balaton_CV_Resume.pdf</span>
                </span>
                <span className="text-[var(--muted)] hidden sm:inline shrink-0">
                  Tip: Use Download if your browser blocks inline PDFs
                </span>
              </div>
              <iframe
                src={`${resumeUrl}#toolbar=1&view=FitH`}
                title="Karl Christian Balaton Resume PDF"
                className="w-full h-[74vh] min-h-[540px] bg-white border-0"
              />
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-[var(--muted)]">
              Resume PDF is currently unavailable. Please use the Summary view above.
            </div>
          )}
        </motion.div>
      ) : (
        <div className="space-y-4">
          {/* Role Focus Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="inline-flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-1">
                Focus:
              </span>
              {(
                [
                  { id: 'all', label: 'All Disciplines' },
                  { id: 'game', label: 'Game Dev' },
                  { id: 'web', label: 'Web Dev' },
                ] as { id: RoleFocus; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRoleFocus(opt.id)}
                  aria-pressed={roleFocus === opt.id}
                  className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    roleFocus === opt.id
                      ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                      : 'bg-[var(--paper)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="font-mono text-[11px] text-[var(--muted)]">
              Tailored for {roleFocus === 'all' ? 'full profile' : roleFocus === 'game' ? 'Game Dev roles' : 'Web Dev roles'}
            </p>
          </div>

          <motion.div
            key={`summary-view-${roleFocus}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4"
          >
            {/* Left Column: Education & Filtered Core Stack */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bento-card p-6 space-y-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Education</span>
                </h3>
                <div>
                  <p className="text-base font-bold text-[var(--navy)]">
                    {profile.about.education.degree}
                  </p>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    {profile.about.education.major}
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] mt-1.5">
                    {profile.about.education.institution} · {profile.about.education.period}
                  </p>
                </div>
                <div className="pt-3 border-t border-[var(--line)]">
                  <p className="text-sm font-semibold text-[var(--navy)]">
                    {profile.about.education.secondaryDegree}
                  </p>
                  <p className="text-xs font-mono text-[var(--muted)] mt-0.5">
                    {profile.about.education.secondaryInstitution} ·{' '}
                    {profile.about.education.secondaryPeriod}
                  </p>
                </div>
              </div>

              <div className="bento-card p-6 space-y-3">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>
                    {roleFocus === 'all' ? 'Core Stack' : roleFocus === 'game' ? 'Game Dev Stack' : 'Web Dev Stack'}
                  </span>
                </h3>
                <div className="space-y-3">
                  {filteredSkills.map((group) => (
                    <div key={group.index} className="space-y-1.5">
                      <p className="text-xs font-semibold text-[var(--navy)]">{group.category}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item.name}
                            className="px-2.5 py-1 rounded-full bg-[var(--cream)] border border-[var(--line)] text-[11px] font-medium text-[var(--navy)]"
                          >
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Relevant Projects, Experience & Recognition */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bento-card p-6 space-y-3.5">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                  Highlighted Projects ({highlightedProjects.length})
                </h3>
                <div className="divide-y divide-[var(--line)]">
                  {highlightedProjects.map((proj) => (
                    <div key={proj.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-sm font-bold text-[var(--navy)]">{proj.title}</h4>
                        <span className="font-mono text-[11px] text-[var(--muted)]">{proj.year}</span>
                      </div>
                      <p className="text-xs text-[var(--accent-ink)] font-medium">
                        {proj.role} · {formatCategoryLabel(proj.category)}
                      </p>
                      <p className="text-xs text-[var(--muted)] leading-relaxed">{proj.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bento-card p-6 space-y-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                  Experience &amp; Roles
                </h3>
                <div className="divide-y divide-[var(--line)]">
                  {experience.map((item) => (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-base font-bold text-[var(--navy)]">{item.title}</h4>
                        <span className="font-mono text-xs text-[var(--muted)]">{item.year}</span>
                      </div>
                      <p className="text-xs font-medium text-[var(--accent-ink)]">
                        {item.organization}
                        {item.location ? ` · ${item.location}` : ''}
                      </p>
                      <ul className="space-y-1 pt-1">
                        {item.details.map((d, i) => (
                          <li key={i} className="text-xs leading-relaxed text-[var(--muted)] flex gap-2">
                            <span className="text-[var(--accent-ink)]">•</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bento-card p-6 space-y-4">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>Recognition</span>
                </h3>
                <div className="divide-y divide-[var(--line)]">
                  {awards.map((item) => (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-base font-bold text-[var(--navy)]">{item.title}</h4>
                        <span className="font-mono text-xs text-[var(--muted)]">{item.year}</span>
                      </div>
                      <p className="text-sm text-[var(--muted)]">{item.outcome}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
