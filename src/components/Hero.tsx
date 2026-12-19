import { useRef } from 'react';
import { ArrowDownRight, ArrowRight, FileText } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { MediaFrame } from './MediaFrame';
import { HeroBackdrop3D } from './HeroBackdrop3D';
import { TiltFrame3D } from './TiltFrame3D';

export function Hero() {
  const { data, loading } = usePortfolio();
  const profile = data.profile;

  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative pt-24 pb-14 sm:pt-30 sm:pb-20 lg:pt-36 lg:pb-24 border-b border-white/[0.08] overflow-hidden"
    >
      {/* Interactive 3D wireframe world-space backdrop */}
      <HeroBackdrop3D />

      {/* Subtle architectural radial lighting behind hero composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(229,169,60,0.07)_0%,rgba(10,10,11,0)_70%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Split-screen editorial composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Typographic introduction */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between py-1 sm:py-2"
          >
            {loading ? (
              <div className="space-y-6 py-2" aria-busy="true" aria-label="Loading profile">
                <div className="h-4 w-56 rounded bg-[#18181C] animate-pulse" />
                <div className="space-y-3">
                  <div className="h-12 w-full max-w-xl rounded bg-[#18181C] animate-pulse" />
                  <div className="h-12 w-4/5 max-w-lg rounded bg-[#18181C] animate-pulse" />
                </div>
                <div className="space-y-2.5 max-w-xl pt-2">
                  <div className="h-4 w-full rounded bg-[#18181C] animate-pulse" />
                  <div className="h-4 w-11/12 rounded bg-[#18181C] animate-pulse" />
                  <div className="h-4 w-3/4 rounded bg-[#18181C] animate-pulse" />
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs sm:text-[13px] font-medium text-[#A8A49C] tracking-wide mb-5">
                  <span className="text-[#F3F1ED]">{profile.fullName}</span>
                  <span className="text-[#6E6B66] mx-2.5" aria-hidden="true">
                    /
                  </span>
                  <span className="text-[#E5A93C]">{profile.roleTitle}</span>
                </p>

                <h1 className="font-display text-[clamp(2.35rem,4.7vw,4.45rem)] font-normal leading-[1.04] tracking-[-0.025em] text-[#F3F1ED] max-w-2xl">
                  Building <em className="italic text-[#E5A93C]">tactile multiplayer worlds</em> and
                  responsive web systems.
                </h1>

                <p className="mt-6 sm:mt-7 text-[15px] sm:text-base leading-[1.72] text-[#A8A49C] max-w-[58ch]">
                  {profile.intro}
                </p>
              </div>
            )}

            <div className="mt-9 sm:mt-10 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="min-h-[44px] inline-flex items-center gap-2.5 px-6 py-3 bg-[#E5A93C] text-[#0A0A0B] text-sm font-semibold rounded-md hover:bg-[#F0B84F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
              >
                <span>Explore Selected Works</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 border border-white/[0.14] text-[#F3F1ED] text-sm font-medium rounded-md hover:border-white/30 hover:bg-white/[0.04] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                <span>Get in Touch</span>
                <ArrowRight className="w-4 h-4 text-[#A8A49C]" />
              </button>

              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-[#A8A49C] hover:text-[#E5A93C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-md"
                >
                  <FileText className="w-4 h-4" />
                  <span>Resume (PDF)</span>
                </a>
              )}
            </div>
          </motion.div>

          {/* Right column: Dominant atmospheric environment render */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <TiltFrame3D maxTilt={4.5} className="h-full">
              <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[430px] rounded-xl overflow-hidden border border-white/[0.12] bg-[#121215] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
                {loading ? (
                  <div className="w-full h-full bg-[#18181C] animate-pulse" />
                ) : (
                  <motion.div
                    style={shouldReduceMotion ? undefined : { y: imageY }}
                    className={shouldReduceMotion ? 'w-full h-full' : 'w-full h-[110%] -mt-[5%]'}
                  >
                    <MediaFrame
                      src={profile.heroImage}
                      alt={profile.heroImageAlt}
                      fallbackTitle="Barlin Street Environment"
                      priority
                      className="w-full h-full"
                    />
                  </motion.div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/92 via-[#0A0A0B]/25 to-transparent pointer-events-none"
                />
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#F3F1ED]">{profile.heroCaption}</p>
                    <p className="text-xs text-[#A8A49C] mt-0.5">{profile.heroCaptionSub}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#E5A93C] tabular-nums shrink-0">
                    {profile.location}
                  </span>
                </div>
              </div>
            </TiltFrame3D>
          </motion.div>
        </div>

        {/* Full-width 4-column editorial specification strip below hero split */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 lg:mt-16 pt-8 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-white/[0.08]"
        >
          {profile.heroMetrics.map((item, idx) => (
            <div
              key={item.label}
              className={`space-y-1 ${idx > 0 ? 'lg:pl-7' : ''} ${idx < 3 ? 'lg:pr-6' : ''}`}
            >
              <p className="text-xs text-[#8A8680]">{item.label}</p>
              <p className="text-sm font-medium text-[#F3F1ED]">{item.value}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
