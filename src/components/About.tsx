import { usePortfolio } from '../context/PortfolioContext';
import { MediaFrame } from './MediaFrame';
import { ScrollReveal } from './ScrollReveal';

export function About() {
  const { data, loading } = usePortfolio();
  const profile = data.profile;
  const { about } = profile;

  return (
    <section id="about" className="py-20 sm:py-24 lg:py-28 border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column: Section title & documentary portrait */}
          <ScrollReveal className="lg:col-span-4 space-y-6">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-[#8A8680] tabular-nums">01</span>
              <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#F3F1ED]">
                About
              </h2>
            </div>

            <figure className="space-y-3">
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-white/[0.1] bg-[#121215]">
                {loading ? (
                  <div className="w-full h-full bg-[#18181C] animate-pulse" />
                ) : (
                  <MediaFrame
                    src={about.portrait}
                    alt={about.portraitAlt}
                    fallbackTitle="Karl Christian Balaton"
                    className="w-full h-full"
                    imgClassName="object-top"
                  />
                )}
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[#8A8680]">
                <span>{about.portraitCaption}</span>
                <span>{profile.location}</span>
              </figcaption>
            </figure>
          </ScrollReveal>

          {/* Right column: Editorial narrative & structured credentials */}
          <div className="lg:col-span-8 lg:pt-11">
            {loading ? (
              <div className="space-y-6" aria-busy="true" aria-label="Loading biography">
                <div className="space-y-2.5">
                  <div className="h-7 w-full rounded bg-[#18181C] animate-pulse" />
                  <div className="h-7 w-4/5 rounded bg-[#18181C] animate-pulse" />
                </div>
                <div className="space-y-2.5 pt-4">
                  <div className="h-4 w-full rounded bg-[#18181C] animate-pulse" />
                  <div className="h-4 w-11/12 rounded bg-[#18181C] animate-pulse" />
                  <div className="h-4 w-5/6 rounded bg-[#18181C] animate-pulse" />
                </div>
              </div>
            ) : (
              <>
                <ScrollReveal delay={0.08}>
                  <p className="font-display text-xl sm:text-2xl lg:text-[28px] font-normal leading-[1.32] tracking-[-0.015em] text-[#F3F1ED] max-w-3xl">
                    {about.lead}
                  </p>

                  <div className="mt-8 space-y-5 text-[15px] sm:text-base leading-[1.74] text-[#A8A49C] max-w-[66ch]">
                    {about.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </ScrollReveal>

                {/* Clean two-column hairline-separated breakdown (no nested card boxes) */}
                <ScrollReveal
                  delay={0.14}
                  className="mt-12 pt-10 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-2 gap-10"
                >
                  <div className="space-y-3">
                    <h3 className="text-xs font-medium text-[#E5A93C] tracking-wide">Education</h3>
                    <div>
                      <p className="font-sans text-base font-semibold tracking-[-0.015em] text-[#F3F1ED]">
                        {about.education.degree}
                      </p>
                      <p className="text-sm text-[#F3F1ED]/85 mt-0.5">{about.education.major}</p>
                      <p className="text-sm text-[#A8A49C] mt-1">
                        {about.education.institution} <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono tabular-nums text-xs text-[#8A8680]">
                          {about.education.period}
                        </span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/[0.06]">
                      <p className="text-sm font-medium text-[#F3F1ED]">
                        {about.education.secondaryDegree}
                      </p>
                      <p className="text-xs text-[#8A8680] mt-0.5">
                        {about.education.secondaryInstitution} <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono tabular-nums">
                          {about.education.secondaryPeriod}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-medium text-[#E5A93C] tracking-wide">
                      Specialization &amp; Focus
                    </h3>
                    <p className="font-sans text-base font-semibold tracking-[-0.015em] text-[#F3F1ED]">
                      {about.specialization.primary}
                    </p>
                    <p className="text-sm text-[#A8A49C]">
                      Secondary track: {about.specialization.secondary}
                    </p>
                    <p className="text-sm leading-[1.68] text-[#A8A49C] pt-1">
                      {about.specialization.interests}
                    </p>
                  </div>
                </ScrollReveal>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
