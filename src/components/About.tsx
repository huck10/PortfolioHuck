import { FileText, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { MediaFrame } from './MediaFrame';
import { ScrollReveal } from './ScrollReveal';
import { TiltFrame3D } from './TiltFrame3D';

export function About() {
  const { data, loading } = usePortfolio();
  const profile = data.profile;
  const { about } = profile;

  return (
    <section
      id="about"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
            Profile
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
            About Me
          </h2>
        </div>

        {profile.resumeUrl && (
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--white)] border border-[var(--line)] text-xs font-semibold text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
            <span>Download Resume (PDF)</span>
          </a>
        )}
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Portrait Card */}
        <ScrollReveal delay={0.04} className="lg:col-span-4">
          <div className="bento-card p-4 space-y-3">
            <TiltFrame3D maxTilt={4}>
              <div className="aspect-[3/4] rounded-[15px] overflow-hidden bg-[#16161a] border border-[var(--line)]">
                {loading ? (
                  <div className="w-full h-full bg-[var(--tint-strong)] animate-pulse" />
                ) : (
                  <MediaFrame
                    src={about.portrait}
                    alt={about.portraitAlt}
                    fallbackTitle="Karl Christian Balaton"
                    className="w-full h-full"
                    imgClassName="object-[50%_24%] scale-[1.08] contrast-[1.05]"
                  />
                )}
              </div>
            </TiltFrame3D>
            <div className="flex items-center justify-between gap-3 pt-1 px-1 text-xs">
              <span className="font-semibold text-[var(--navy)]">{about.portraitCaption}</span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--muted)] shrink-0">
                <MapPin className="w-3 h-3 text-[var(--accent-ink)]" />
                <span>{profile.location}</span>
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Right Narrative & Credential Cards */}
        <div className="lg:col-span-8 space-y-5">
          {loading ? (
            <div className="bento-card p-6 space-y-4" aria-busy="true" aria-label="Loading biography">
              <div className="h-7 w-full rounded bg-[var(--tint-strong)] animate-pulse" />
              <div className="h-7 w-4/5 rounded bg-[var(--tint-strong)] animate-pulse" />
              <div className="h-24 w-full rounded bg-[var(--tint-strong)] animate-pulse" />
            </div>
          ) : (
            <>
              <ScrollReveal delay={0.06} className="bento-card p-6 sm:p-7 space-y-5">
                <p className="text-xl sm:text-[23px] font-semibold leading-[1.35] tracking-[-0.02em] text-[var(--navy)]">
                  {about.lead}
                </p>

                <div className="space-y-4 text-[14.5px] sm:text-[15px] leading-[1.75] text-[var(--muted)]">
                  {about.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ScrollReveal delay={0.1} className="bento-card p-5 sm:p-6 space-y-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Education</span>
                  </h3>
                  <div>
                    <p className="text-base font-bold text-[var(--navy)]">
                      {about.education.degree}
                    </p>
                    <p className="text-sm text-[var(--muted)] mt-0.5">{about.education.major}</p>
                    <p className="text-xs text-[var(--muted)] mt-1.5">
                      {about.education.institution} ·{' '}
                      <span className="font-mono tabular-nums">{about.education.period}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--line)]">
                    <p className="text-sm font-semibold text-[var(--navy)]">
                      {about.education.secondaryDegree}
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      {about.education.secondaryInstitution} ·{' '}
                      <span className="font-mono tabular-nums">
                        {about.education.secondaryPeriod}
                      </span>
                    </p>
                  </div>
                </ScrollReveal>

                <ScrollReveal delay={0.12} className="bento-card p-5 sm:p-6 space-y-3.5">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Focus Areas</span>
                  </h3>
                  <p className="text-base font-bold text-[var(--navy)]">
                    {about.specialization.primary}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    Also: {about.specialization.secondary}
                  </p>
                  <p className="text-sm leading-[1.65] text-[var(--muted)] pt-1">
                    {about.specialization.interests}
                  </p>
                </ScrollReveal>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
