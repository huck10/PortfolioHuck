import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUpRight, ChevronDown, FileText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { CredentialType } from '../data/portfolio';
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT, ScrollReveal } from './ScrollReveal';

const FILTER_TABS: CredentialType[] = [
  'All',
  'Awards & Honors',
  'Experience',
  'Education & Certificates',
];

export function Achievements() {
  const { data, loading } = usePortfolio();
  const credentials = data.credentials;
  const resumeUrl = data.profile.resumeUrl;

  const [activeFilter, setActiveFilter] = useState<CredentialType>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'chronological'>('newest');
  const [expandedId, setExpandedId] = useState<string | null>(credentials[0]?.id ?? null);

  useEffect(() => {
    if (credentials.length > 0 && !credentials.some((c) => c.id === expandedId)) {
      setExpandedId(credentials[0].id);
    }
  }, [credentials, expandedId]);

  const filtered = useMemo(() => {
    const items =
      activeFilter === 'All'
        ? credentials
        : credentials.filter((item) => item.type === activeFilter);

    return [...items].sort((a, b) =>
      sortOrder === 'newest' ? b.sortOrder - a.sortOrder : a.sortOrder - b.sortOrder
    );
  }, [credentials, activeFilter, sortOrder]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="achievements" className="py-20 sm:py-24 lg:py-28 border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal className="space-y-6 pb-10 border-b border-white/[0.08]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#8A8680] tabular-nums">04</span>
                <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#F3F1ED]">
                  Achievements &amp; Experience
                </h2>
              </div>
              <p className="text-[15px] text-[#A8A49C] leading-[1.68]">
                Competition honors, game leadership milestones, and academic foundation
                {resumeUrl ? (
                  <>
                    {' '}
                    from{' '}
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#F3F1ED] underline decoration-[#E5A93C]/50 underline-offset-4 hover:text-[#E5A93C] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Karl Balaton&apos;s Resume (PDF)</span>
                    </a>
                  </>
                ) : null}
                . Select any entry to expand key highlights.
              </p>
            </div>

            {/* Filter controls */}
            <div
              role="tablist"
              aria-label="Filter experience and achievements"
              className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-[#121215] border border-white/[0.08] rounded-lg self-start lg:self-auto"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab)}
                    className={`min-h-[38px] px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121215] ${
                      isActive
                        ? 'bg-[#E5A93C] text-[#0A0A0B]'
                        : 'text-[#A8A49C] hover:text-[#F3F1ED] hover:bg-white/[0.04]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timeline navigation & sort strip */}
          {!loading && filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#8A8680] mr-1">Timeline jump:</span>
                {filtered.map((item) => {
                  const isFocused = expandedId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setExpandedId(item.id);
                        const el = document.getElementById(`credential-${item.id}`);
                        if (el) {
                          const reduced = window.matchMedia(
                            '(prefers-reduced-motion: reduce)'
                          ).matches;
                          el.scrollIntoView({
                            behavior: reduced ? 'auto' : 'smooth',
                            block: 'center',
                          });
                        }
                      }}
                      className={`min-h-[30px] px-2.5 py-1 font-mono tabular-nums rounded border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                        isFocused
                          ? 'border-[#E5A93C]/70 text-[#E5A93C] bg-[#E5A93C]/10'
                          : 'border-white/[0.08] text-[#A8A49C] hover:text-[#F3F1ED] hover:border-white/25'
                      }`}
                    >
                      {item.year}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setSortOrder((prev) => (prev === 'newest' ? 'chronological' : 'newest'))
                }
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#A8A49C] border border-white/[0.08] rounded-md hover:text-[#F3F1ED] hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-[#E5A93C]" />
                <span>
                  {sortOrder === 'newest' ? 'Order: Newest First' : 'Order: Chronological'}
                </span>
              </button>
            </div>
          )}
        </ScrollReveal>

        {/* Loading skeleton / Empty / Expandable editorial timeline ledger */}
        {loading ? (
          <div className="divide-y divide-white/[0.08]" aria-busy="true" aria-label="Loading timeline">
            {[0, 1, 2].map((i) => (
              <div key={i} className="py-7 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-3 h-5 w-28 rounded bg-[#18181C] animate-pulse" />
                <div className="md:col-span-5 h-6 w-3/4 rounded bg-[#18181C] animate-pulse" />
                <div className="md:col-span-4 h-12 rounded bg-[#18181C] animate-pulse" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-sm text-[#A8A49C]">
            No published records found for {activeFilter}.
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeFilter}-${sortOrder}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="divide-y divide-white/[0.08]"
            >
              {filtered.map((item, idx) => {
                const isExpanded = expandedId === item.id;
                return (
                  <motion.div
                    id={`credential-${item.id}`}
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={EDITORIAL_VIEWPORT}
                    transition={{
                      duration: 0.5,
                      delay: Math.min(idx * 0.05, 0.2),
                      ease: EDITORIAL_EASE,
                    }}
                    className="py-6 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      aria-expanded={isExpanded}
                      className="w-full text-left group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline hover:bg-white/[0.02] transition-colors px-3 py-2 -mx-3 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      <div className="md:col-span-3 flex flex-wrap md:flex-col gap-x-3 gap-y-1">
                        <span className="font-mono tabular-nums text-sm text-[#F3F1ED]">
                          {item.year}
                        </span>
                        <span className="text-xs text-[#E5A93C]">{item.type}</span>
                      </div>

                      <div className="md:col-span-5 space-y-1">
                        <h3 className="font-sans text-base sm:text-lg font-semibold tracking-[-0.015em] text-[#F3F1ED] group-hover:text-[#E5A93C] transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#8A8680]">
                          <span>{item.organization}</span>
                          {item.location && (
                            <>
                              <span className="mx-2 text-[#6E6B66]" aria-hidden="true">
                                ·
                              </span>
                              <span>{item.location}</span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="md:col-span-4 flex items-start justify-between gap-4">
                        <p className="text-sm leading-[1.68] text-[#A8A49C]">{item.outcome}</p>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-4 h-4 text-[#8A8680] shrink-0 mt-1 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-[#E5A93C]' : ''
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 pb-2 md:grid md:grid-cols-12 md:gap-8">
                            <div className="md:col-start-4 md:col-span-9 p-4 sm:p-5 rounded-lg bg-[#121215] border border-white/[0.08] space-y-4">
                              {item.details.length > 0 && (
                                <ul className="space-y-2.5">
                                  {item.details.map((detail, dIdx) => (
                                    <li
                                      key={dIdx}
                                      className="flex items-start gap-2.5 text-sm leading-[1.65] text-[#F3F1ED]/90"
                                    >
                                      <span className="font-mono text-xs text-[#E5A93C] mt-1">
                                        0{dIdx + 1}.
                                      </span>
                                      <span>{detail}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}

                              <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
                                <span className="text-[#8A8680]">{item.placeholderTag}</span>
                                {item.certificateUrl && item.certificateLabel && (
                                  <a
                                    href={item.certificateUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-medium text-[#E5A93C] hover:text-[#F0B84F] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                                  >
                                    <span>{item.certificateLabel}</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
