import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Atom,
  Award,
  Braces,
  Coffee,
  Database,
  ExternalLink,
  GitBranch,
  Layout,
  Server,
  Wind,
} from 'lucide-react';
import {
  PROFILE,
  SKILL_CATEGORIES,
  SkillCategory,
  SkillIconKey,
} from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';

const ICON_MAP: Record<SkillIconKey, React.FC<{ className?: string }>> = {
  coffee: Coffee,
  braces: Braces,
  server: Server,
  layout: Layout,
  database: Database,
  atom: Atom,
  wind: Wind,
  git: GitBranch,
};

export const SkillsSection: React.FC = () => {
  const { isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');

  const filteredSkills =
    activeCategory === 'All'
      ? PROFILE.skills
      : PROFILE.skills.filter((skill) => skill.category === activeCategory);

  return (
    <section id="skills" className="relative z-10 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {isPersonaMode && (
              <span className="persona-badge px-3 py-1 text-xs">
                <span>02 // COMPENDIUM</span>
              </span>
            )}
            <h2
              className={`persona-heading ${isPersonaMode ? 'mt-2 text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}
              style={{ color: 'var(--text-primary)' }}
            >
              {isPersonaMode ? 'SKILLS & TECH STACK' : 'Technical Stack'}
            </h2>
          </div>

          {/* Filterable Category Tabs */}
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
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => {
                    audio.playConfirm();
                    setActiveCategory(category);
                  }}
                  className={`persona-btn px-3.5 py-1.5 font-mono-hud text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    selected ? 'persona-active-frame' : ''
                  }`}
                  style={{
                    background: selected ? 'var(--accent-primary)' : 'var(--surface-panel)',
                    color: selected ? 'var(--text-on-accent)' : 'var(--text-primary)',
                    borderColor: selected ? undefined : 'var(--border-subtle)',
                    borderWidth: selected ? undefined : '2px',
                    borderStyle: 'solid',
                  }}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skill Cards Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredSkills.map((skill, idx) => {
            const Icon = ICON_MAP[skill.icon];
            return (
              <motion.article
                key={skill.id}
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                onMouseEnter={() => audio.playTick()}
                className="persona-panel persona-panel-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center border-2"
                      style={{
                        background: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--border-sharp)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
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

                  <h3
                    className="font-display mt-3 text-2xl tracking-wide uppercase leading-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {skill.name}
                  </h3>

                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="persona-badge px-2 py-0.5 text-[10px]">
                      <span>{skill.category}</span>
                    </span>
                    {skill.modular && (
                      <span
                        className="font-mono-hud text-[10px] font-bold uppercase"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        SLOT
                      </span>
                    )}
                  </div>

                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {skill.description}
                  </p>
                </div>

                {/* Persona Proficiency Gauge */}
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between font-mono-hud text-[11px] font-bold">
                    <span style={{ color: 'var(--text-muted)' }}>MASTERY</span>
                    <span style={{ color: 'var(--text-primary)' }}>LV. {skill.level}</span>
                  </div>
                  <div
                    className="h-3 w-full overflow-hidden p-[2px]"
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1.5px solid var(--border-sharp)',
                    }}
                  >
                    <motion.div
                      initial={reducedMotion ? false : { width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full"
                      style={{
                        width: `${skill.level}%`,
                        background: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Licenses & Certifications */}
        {PROFILE.certifications.length > 0 && (
          <div className="mt-8">
            <span
              className="font-mono-hud mb-3 block text-xs font-bold tracking-widest uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              {isPersonaMode ? 'VERIFIED CREDENTIAL // PASSIVE TRAIT' : 'Licenses & Certifications'}
            </span>
            <div className="grid grid-cols-1 gap-4">
              {PROFILE.certifications.map((cert) => (
                <div
                  key={cert.id}
                  data-testid={`cert-${cert.id}`}
                  className="persona-panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center border-2"
                      style={{
                        background: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--border-sharp)',
                      }}
                    >
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <h3
                        className={
                          isPersonaMode
                            ? 'font-display text-2xl tracking-wide uppercase'
                            : 'text-base font-bold tracking-tight'
                        }
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {cert.title}
                      </h3>
                      <p
                        className="text-sm font-semibold"
                        style={{ color: isPersonaMode ? 'var(--text-highlight)' : 'var(--accent-primary)' }}
                      >
                        {cert.issuer}
                      </p>
                      <p
                        className="font-mono-hud mt-1 text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {cert.issued} · Credential ID: {cert.credentialId}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 sm:items-end">
                    <div className="flex flex-wrap gap-1.5 sm:max-w-xs sm:justify-end">
                      {cert.skills.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-hud px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            background: 'var(--bg-elevated)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => audio.playTick()}
                        onClick={() => audio.playConfirm()}
                        className="persona-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                        style={{
                          background: 'var(--accent-primary)',
                          color: 'var(--text-on-accent)',
                        }}
                      >
                        Verify on Credly
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
