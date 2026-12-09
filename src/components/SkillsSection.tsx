import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Braces,
  Coffee,
  Database,
  Flame,
  GitBranch,
  Layers,
  Layout,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { SKILL_CATEGORIES, SKILLS, SkillCategory, SkillIconKey } from '../data/skills';
import { usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';

const ICON_MAP: Record<SkillIconKey, React.FC<{ className?: string }>> = {
  coffee: Coffee,
  braces: Braces,
  server: Server,
  layout: Layout,
  terminal: Terminal,
  database: Database,
  flame: Flame,
  layers: Layers,
  smartphone: Smartphone,
  git: GitBranch,
};

export const SkillsSection: React.FC = () => {
  const { reducedMotion } = usePersonaTheme();
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');

  const filteredSkills =
    activeCategory === 'All'
      ? SKILLS
      : SKILLS.filter((skill) => skill.category === activeCategory);

  return (
    <section id="skills" className="relative z-10 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="persona-badge px-3 py-1 text-xs">
              <span>02 // COMPENDIUM</span>
            </span>
            <h2
              className="font-display mt-2 text-4xl sm:text-5xl tracking-wide uppercase"
              style={{ color: 'var(--text-primary)' }}
            >
              SKILLS &amp; TECH STACK
            </h2>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
          >
            {SKILL_CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onMouseEnter={() => sfx.play('tick')}
                  onClick={() => {
                    sfx.play('confirm');
                    setActiveCategory(category);
                  }}
                  className="persona-btn px-3.5 py-1.5 font-mono-hud text-xs font-bold uppercase tracking-wider cursor-pointer"
                  style={{
                    background: selected ? 'var(--accent)' : 'var(--bg-surface)',
                    color: selected ? 'var(--text-on-accent)' : 'var(--text-primary)',
                    border: `2px solid ${selected ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                  }}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skill Cards Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((skill, idx) => {
            const Icon = ICON_MAP[skill.icon];
            return (
              <motion.article
                key={skill.id}
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.03 }}
                onMouseEnter={() => sfx.play('tick')}
                className="persona-card persona-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center border-2"
                        style={{
                          background: 'var(--accent)',
                          color: 'var(--text-on-accent)',
                          borderColor: 'var(--border-strong)',
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3
                          className="font-display text-xl tracking-wide uppercase leading-tight"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {skill.name}
                        </h3>
                        <span
                          className="font-mono-hud text-[11px] font-bold uppercase tracking-wider"
                          style={{ color: 'var(--accent)' }}
                        >
                          {skill.category}
                          {skill.isPlaceholderSlot ? ' · MODULAR' : ''}
                        </span>
                      </div>
                    </div>

                    <span
                      className="font-mono-hud shrink-0 px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        background: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {skill.costTag}
                    </span>
                  </div>

                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {skill.description}
                  </p>
                </div>

                {/* Persona Proficiency Gauge */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between font-mono-hud text-[11px] font-bold">
                    <span style={{ color: 'var(--text-muted)' }}>PROFICIENCY</span>
                    <span style={{ color: 'var(--text-primary)' }}>LV. {skill.level}</span>
                  </div>
                  <div
                    className="h-3 w-full overflow-hidden p-[2px]"
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1.5px solid var(--border-strong)',
                    }}
                  >
                    <motion.div
                      initial={reducedMotion ? false : { width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full"
                      style={{
                        width: `${skill.level}%`,
                        background: 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
