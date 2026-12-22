import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, ArrowUpRight, ChevronDown, FileText } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { CredentialType } from '../data/portfolio';
import { EDITORIAL_EASE, ScrollReveal } from './ScrollReveal';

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
  const [lineProgress, setLineProgress] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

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

  useEffect(() => {
    if (shouldReduceMotion) {
      setLineProgress(1);
      return;
    }
    const panel = document.getElementById('main-panel');
    const update = () => {
      const node = listRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const viewH = window.innerHeight || 800;
      const start = viewH * 0.8;
      const ratio = (start - rect.top) / Math.max(rect.height, 1);
      setLineProgress(Math.max(0.08, Math.min(1, ratio)));
    };
    update();
    panel?.addEventListener('scroll', update, { passive: true });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      panel?.removeEventListener('scroll', update);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [filtered.length, shouldReduceMotion]);

  return (
    <section
      id="achievements"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <ScrollReveal className="space-y-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
            Recognition
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
            Awards &amp; Timeline
          </h2>
          <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
            Competitions, roles, and coursework
            {resumeUrl ? (
              <>
                {' '}
                listed on my{' '}
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent-ink)] underline underline-offset-4 hover:opacity-80 transition-opacity font-medium"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>resume (PDF)</span>
                </a>
              </>
            ) : null}
            .
          </p>
        </div>

        {/* Filter & Sort Bar */}
        <div className="bento-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={`tactile-press relative min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'bg-[var(--white)] text-[var(--muted)] border border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="awards-active-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--accent)] shadow-[0_8px_18px_-10px_rgba(var(--accent-rgb),0.6)]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'chronological' : 'newest'))
            }
            className="min-h-[36px] self-start md:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[var(--line)] bg-[var(--cream)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer shrink-0"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
            <span>{sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}</span>
          </button>
        </div>
      </ScrollReveal>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bento-card h-24 bg-[var(--tint-strong)] animate-pulse" />
          ))}
        </div>
      ) : (
        <div ref={listRef} className="relative pl-6 sm:pl-8 space-y-3">
          {/* Static base rail */}
          <span
            aria-hidden="true"
            className="absolute left-[7px] sm:left-[9px] top-3 bottom-3 w-[2px] rounded-full bg-[var(--line)]"
          />
          {/* Scroll-drawing active accent rail */}
          <span
            aria-hidden="true"
            style={{ transform: `scaleY(${lineProgress})` }}
            className="absolute left-[7px] sm:left-[9px] top-3 bottom-3 w-[2px] rounded-full bg-[var(--accent)] origin-top transition-transform duration-150 ease-out"
          />

          {filtered.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const nodeThreshold = filtered.length > 1 ? idx / (filtered.length - 1) : 0;
            const lit = isExpanded || lineProgress >= nodeThreshold * 0.92;
            return (
              <div
                id={`credential-${item.id}`}
                key={item.id}
                className="relative bento-card overflow-visible transition-colors"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[22px] sm:-left-[28px] top-7 w-3 h-3 rounded-full border-2 transition-colors duration-200 ${
                    lit
                      ? 'bg-[var(--accent)] border-[var(--cream)] shadow-[0_0_0_3px_rgba(var(--accent-rgb),0.18)]'
                      : 'bg-[var(--paper)] border-[var(--line-strong)]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                  aria-expanded={isExpanded}
                  className="w-full text-left group p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline cursor-pointer"
                >
                  <div className="md:col-span-3 flex flex-wrap md:flex-col gap-x-3 gap-y-0.5">
                    <span className="font-mono tabular-nums text-sm font-semibold text-[var(--navy)]">
                      {item.year}
                    </span>
                    <span className="text-xs font-medium text-[var(--accent-ink)]">
                      {item.type}
                    </span>
                  </div>

                  <div className="md:col-span-5">
                    <h3 className="text-[17px] font-bold text-[var(--navy)] group-hover:text-[var(--accent-ink)] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                  </div>

                  <div className="md:col-span-4 flex items-start justify-between gap-4">
                    <p className="text-sm leading-[1.6] text-[var(--muted)]">{item.outcome}</p>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--muted)] shrink-0 mt-1 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-[var(--accent-ink)]' : ''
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
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1">
                        <div className="p-4 sm:p-5 rounded-[14px] bg-[var(--cream)] border border-[var(--line)] space-y-3">
                          <ul className="space-y-2">
                            {item.details.map((detail, dIdx) => (
                              <li
                                key={dIdx}
                                className="flex items-start gap-2.5 text-sm leading-[1.6] text-[var(--navy)]"
                              >
                                <span className="font-mono text-xs text-[var(--accent-ink)] mt-1">
                                  —
                                </span>
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>

                          {item.certificateUrl && item.certificateLabel && (
                            <div className="pt-2 border-t border-[var(--line)] flex justify-end">
                              <a
                                href={item.certificateUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-ink)] hover:underline"
                              >
                                <span>{item.certificateLabel}</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
