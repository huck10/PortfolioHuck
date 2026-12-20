import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { SkillItem } from '../data/portfolio';
import { EDITORIAL_EASE, ScrollReveal } from './ScrollReveal';

interface SkillsProps {
  onOpenProject: (projectId: string) => void;
}

export function Skills({ onOpenProject }: SkillsProps) {
  const { data, loading } = usePortfolio();
  const skillGroups = data.skills;
  const projects = data.projects;

  const [selectedIndex, setSelectedIndex] = useState<string>(skillGroups[0]?.index ?? '01');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);

  useEffect(() => {
    if (skillGroups.length > 0 && !skillGroups.some((g) => g.index === selectedIndex)) {
      setSelectedIndex(skillGroups[0].index);
      setSelectedSkill(null);
    }
  }, [skillGroups, selectedIndex]);

  const activeGroup = skillGroups.find((g) => g.index === selectedIndex) ?? skillGroups[0] ?? null;

  const handleSelectGroup = (index: string) => {
    setSelectedIndex(index);
    setSelectedSkill(null);
  };

  const handleSelectSkill = (groupIndex: string, skill: SkillItem) => {
    setSelectedIndex(groupIndex);
    setSelectedSkill((prev) => (prev?.name === skill.name ? null : skill));
  };

  const relatedIds = selectedSkill
    ? selectedSkill.relatedProjectIds
    : activeGroup
    ? Array.from(new Set(activeGroup.items.flatMap((i) => i.relatedProjectIds)))
    : [];

  const relatedProjects = projects.filter((p) => relatedIds.includes(p.id));

  return (
    <section
      id="skills"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <ScrollReveal className="space-y-2 max-w-2xl">
        <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
          Toolbox
        </p>
        <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
          Skills &amp; Tools
        </h2>
        <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
          Click any skill card to see where I applied it across real games and web builds.
        </p>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sticky Inspector Card */}
        <ScrollReveal delay={0.05} className="lg:col-span-4 lg:sticky lg:top-6">
          <div className="bento-card p-5 sm:p-6 min-h-[210px]">
            {loading ? (
              <div className="space-y-3" aria-busy="true">
                <div className="h-4 w-24 rounded bg-[var(--tint-strong)] animate-pulse" />
                <div className="h-6 w-44 rounded bg-[var(--tint-strong)] animate-pulse" />
                <div className="h-14 w-full rounded bg-[var(--tint-strong)] animate-pulse" />
              </div>
            ) : activeGroup ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeGroup.index}-${selectedSkill?.name ?? 'group'}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                  className="space-y-4"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                    {selectedSkill ? 'Selected skill' : 'Category focus'}
                  </p>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--navy)]">
                      {selectedSkill ? selectedSkill.name : activeGroup.category}
                    </h3>
                    <p className="text-sm leading-[1.65] text-[var(--muted)] mt-1.5">
                      {selectedSkill ? selectedSkill.context : activeGroup.appliedFocus}
                    </p>
                  </div>

                  {relatedProjects.length > 0 && (
                    <div className="pt-4 border-t border-[var(--line)] space-y-2.5">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                        Used in
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {relatedProjects.map((proj) => (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => onOpenProject(proj.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                          >
                            <span>{proj.title}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            ) : (
              <p className="text-sm text-[var(--muted)]">No skills found.</p>
            )}
          </div>
        </ScrollReveal>

        {/* Right Skill Discipline Cards */}
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <div className="space-y-4" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="bento-card p-5 space-y-3">
                  <div className="h-6 w-48 rounded bg-[var(--tint-strong)] animate-pulse" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="h-20 rounded-[14px] bg-[var(--tint-strong)] animate-pulse" />
                    <div className="h-20 rounded-[14px] bg-[var(--tint-strong)] animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            skillGroups.map((group) => {
              const isSelected = group.index === selectedIndex;
              return (
                <div key={group.index} className="bento-card p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => handleSelectGroup(group.index)}
                    aria-expanded={isSelected}
                    className="w-full text-left flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 group cursor-pointer"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs text-[var(--accent-ink)]">
                        {group.index}
                      </span>
                      <h3
                        className={`text-lg sm:text-xl font-bold tracking-[-0.02em] transition-colors ${
                          isSelected
                            ? 'text-[var(--accent-ink)]'
                            : 'text-[var(--navy)] group-hover:text-[var(--accent-ink)]'
                        }`}
                      >
                        {group.category}
                      </h3>
                    </div>
                    <span className="text-xs text-[var(--muted)] sm:text-right max-w-xs">
                      {group.summary}
                    </span>
                  </button>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {group.items.map((skill) => {
                      const isSkillActive = isSelected && selectedSkill?.name === skill.name;
                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onClick={() => handleSelectSkill(group.index, skill)}
                          aria-pressed={isSkillActive}
                          className={`text-left p-3.5 rounded-[14px] border transition-all cursor-pointer ${
                            isSkillActive
                              ? 'bg-[var(--accent)] border-[var(--accent)] text-white shadow-[0_10px_22px_-12px_rgba(var(--accent-rgb),0.65)]'
                              : 'bg-[var(--cream)] border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">{skill.name}</span>
                            <span
                              className={`font-mono text-[11px] tabular-nums shrink-0 ${
                                isSkillActive ? 'text-white/80' : 'text-[var(--muted)]'
                              }`}
                            >
                              {skill.relatedProjectIds.length}{' '}
                              {skill.relatedProjectIds.length === 1 ? 'build' : 'builds'}
                            </span>
                          </div>
                          <p
                            className={`text-xs leading-relaxed mt-1 ${
                              isSkillActive ? 'text-white/85' : 'text-[var(--muted)]'
                            }`}
                          >
                            {skill.context}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
