import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Crosshair, Layers, ShoppingCart } from 'lucide-react';
import { PROJECTS, ProjectMission } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';
import { MissionBriefingModal } from './MissionBriefingModal';

const MissionFallbackVisual: React.FC<{ mission: ProjectMission }> = ({ mission }) => {
  const isCart = mission.id === 'quickcart';
  return (
    <div
      className="flex h-full w-full flex-col justify-between p-4 font-mono-hud"
      style={{
        background: 'var(--bg-elevated)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-bold opacity-80">
        <span>{mission.code}</span>
        <span>{mission.type.toUpperCase()}</span>
      </div>
      <div className="my-auto flex flex-col items-center justify-center gap-2 py-4">
        <div
          className="flex h-12 w-12 items-center justify-center border-2"
          style={{
            background: 'var(--accent)',
            color: 'var(--text-on-accent)',
            borderColor: 'var(--border-strong)',
          }}
        >
          {isCart ? <ShoppingCart className="h-6 w-6" /> : <Layers className="h-6 w-6" />}
        </div>
        <span className="font-display text-2xl tracking-wider uppercase">{mission.title}</span>
      </div>
      <div className="flex items-center justify-between text-[10px] opacity-75">
        <span>{mission.techStack.slice(0, 3).join(' · ')}</span>
        <span>BRIEFING READY</span>
      </div>
    </div>
  );
};

export const MissionsSection: React.FC = () => {
  const { theme, reducedMotion } = usePersonaTheme();
  const [selectedMission, setSelectedMission] = useState<ProjectMission | null>(null);

  const openMission = (mission: ProjectMission) => {
    sfx.play('modal');
    setSelectedMission(mission);
  };

  return (
    <section id="missions" className="relative z-10 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="persona-badge px-3 py-1 text-xs">
              <span>03 // MISSION BOARD</span>
            </span>
            <h2
              className="font-display mt-2 text-4xl sm:text-5xl tracking-wide uppercase"
              style={{ color: 'var(--text-primary)' }}
            >
              FEATURED MISSIONS
            </h2>
          </div>
          <p
            className="font-mono-hud flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Crosshair className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            SELECT ANY CARD FOR BRIEFING
          </p>
        </div>

        {/* Interactive Skewed Card Deck */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((mission, idx) => (
            <motion.button
              key={mission.id}
              type="button"
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.26, delay: idx * 0.05 }}
              onMouseEnter={() => sfx.play('tick')}
              onClick={() => openMission(mission)}
              className="persona-card persona-card-interactive group flex flex-col overflow-hidden text-left cursor-pointer"
              style={{
                transform:
                  !reducedMotion && theme === 'p5'
                    ? idx % 2 === 0
                      ? 'rotate(-0.8deg)'
                      : 'rotate(0.7deg)'
                    : 'none',
              }}
            >
              {/* Visual Frame */}
              <div
                className="relative aspect-[16/10] w-full overflow-hidden border-b-2"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {mission.image ? (
                  <img
                    src={mission.image}
                    alt={`${mission.title} screenshot`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <MissionFallbackVisual mission={mission} />
                )}

                <span className="persona-badge absolute left-3 top-3 px-2 py-0.5 text-[10px]">
                  <span>{mission.code}</span>
                </span>
                <span
                  className="font-mono-hud absolute right-3 top-3 px-2 py-0.5 text-[10px] font-bold uppercase"
                  style={{
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    border: '1.5px solid var(--border-strong)',
                  }}
                >
                  {mission.status}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="font-display text-2xl tracking-wide uppercase"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {mission.title}
                    </h3>
                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{ color: 'var(--accent)' }}
                    />
                  </div>
                  <p
                    className="font-mono-hud mt-0.5 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--accent)' }}
                  >
                    {mission.role}
                  </p>
                  <p
                    className="mt-2.5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {mission.summary}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  {mission.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-hud px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        background: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <MissionBriefingModal
        mission={selectedMission}
        onClose={() => setSelectedMission(null)}
      />
    </section>
  );
};
