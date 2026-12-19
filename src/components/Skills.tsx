import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { SkillItem } from '../data/portfolio';
import { EDITORIAL_EASE, EDITORIAL_VIEWPORT, ScrollReveal } from './ScrollReveal';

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
    <section id="skills" className="py-20 sm:py-24 lg:py-28 border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left sticky editorial overview */}
          <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#8A8680] tabular-nums">03</span>
                <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#F3F1ED]">
                  Skills &amp; Tooling
                </h2>
              </div>
              <p className="text-[15px] text-[#A8A49C] leading-[1.68]">
                Disciplines organized by production context rather than arbitrary percentages.
                Select any category or capability to inspect applied workflows and related builds.
              </p>
            </div>

            {/* Active discipline / capability spotlight */}
            <div className="p-6 rounded-xl bg-[#121215] border border-white/[0.09] min-h-[210px] space-y-4">
              {loading ? (
                <div className="space-y-3" aria-busy="true" aria-label="Loading skill spotlight">
                  <div className="h-4 w-28 rounded bg-[#18181C] animate-pulse" />
                  <div className="h-6 w-48 rounded bg-[#18181C] animate-pulse" />
                  <div className="h-16 w-full rounded bg-[#18181C] animate-pulse" />
                </div>
              ) : activeGroup ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeGroup.index}-${selectedSkill?.name ?? 'group'}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-[#E5A93C]">
                        {activeGroup.index}
                      </span>
                      <span className="text-[#8A8680]">
                        {selectedSkill ? 'Selected Capability' : 'Applied Practice'}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F3F1ED]">
                        {selectedSkill ? selectedSkill.name : activeGroup.category}
                      </h3>
                      <p className="text-sm leading-[1.65] text-[#A8A49C] mt-2">
                        {selectedSkill ? selectedSkill.context : activeGroup.appliedFocus}
                      </p>
                    </div>

                    {relatedProjects.length > 0 && (
                      <div className="pt-3 border-t border-white/[0.08] space-y-2">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#8A8680]">
                          Applied In
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {relatedProjects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => onOpenProject(proj.id)}
                              className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#0A0A0B] border border-white/[0.1] rounded text-[#F3F1ED] hover:border-[#E5A93C] hover:text-[#E5A93C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                            >
                              <span>{proj.title}</span>
                              <ArrowUpRight className="w-3 h-3 text-[#E5A93C]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <p className="text-sm text-[#A8A49C]">No skill records found.</p>
              )}
            </div>
          </ScrollReveal>

          {/* Right structured discipline ledger */}
          <div className="lg:col-span-8 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
            {loading ? (
              <div className="py-8 space-y-6" aria-busy="true" aria-label="Loading skills list">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-3">
                    <div className="h-6 w-56 rounded bg-[#18181C] animate-pulse" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="h-20 rounded-lg bg-[#18181C] animate-pulse" />
                      <div className="h-20 rounded-lg bg-[#18181C] animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : skillGroups.length === 0 ? (
              <div className="py-12 text-sm text-[#A8A49C]">
                No published skills available yet.
              </div>
            ) : (
              skillGroups.map((group, idx) => {
                const isSelected = group.index === selectedIndex;
                return (
                  <motion.div
                    key={group.index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={EDITORIAL_VIEWPORT}
                    transition={{
                      duration: 0.5,
                      delay: Math.min(idx * 0.05, 0.2),
                      ease: EDITORIAL_EASE,
                    }}
                    className={`py-7 first:pt-6 last:pb-6 transition-colors duration-200 px-3 -mx-3 rounded-lg ${
                      isSelected ? 'bg-white/[0.025]' : 'hover:bg-white/[0.015]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectGroup(group.index)}
                      aria-expanded={isSelected}
                      className="w-full min-h-[44px] py-1 text-left flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B] rounded-sm"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono tabular-nums text-xs transition-colors ${
                            isSelected ? 'text-[#E5A93C]' : 'text-[#8A8680]'
                          }`}
                        >
                          {group.index}.
                        </span>
                        <h3
                          className={`font-sans text-lg sm:text-xl font-semibold tracking-[-0.015em] transition-colors ${
                            isSelected
                              ? 'text-[#F3F1ED]'
                              : 'text-[#F3F1ED]/85 group-hover:text-[#E5A93C]'
                          }`}
                        >
                          {group.category}
                        </h3>
                      </div>

                      <span className="text-xs text-[#A8A49C] sm:text-right max-w-sm">
                        {group.summary}
                      </span>
                    </button>

                    <div className="mt-5 pl-0 sm:pl-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {group.items.map((skill) => {
                        const isSkillActive =
                          isSelected && selectedSkill?.name === skill.name;
                        return (
                          <button
                            key={skill.name}
                            type="button"
                            onClick={() => handleSelectSkill(group.index, skill)}
                            aria-pressed={isSkillActive}
                            className={`text-left p-3 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                              isSkillActive
                                ? 'bg-[#18181C] border-[#E5A93C]/60'
                                : 'bg-transparent border-white/[0.06] hover:border-white/[0.16] hover:bg-white/[0.02]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={`text-sm font-medium ${
                                  isSkillActive ? 'text-[#E5A93C]' : 'text-[#F3F1ED]'
                                }`}
                              >
                                {skill.name}
                              </p>
                              <span className="font-mono text-[10px] text-[#8A8680] tabular-nums shrink-0">
                                {skill.relatedProjectIds.length}{' '}
                                {skill.relatedProjectIds.length === 1 ? 'work' : 'works'}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-[#A8A49C] mt-1">
                              {skill.context}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
