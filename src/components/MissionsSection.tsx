import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Crosshair, Layers, ShoppingCart } from 'lucide-react';
import { PROJECTS, ProjectMission } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';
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
      <div className="flex items-center justify-between text-[10px] font-bold">
        <span>{mission.codename}</span>
        <span>{mission.rank}</span>
      </div>
      <div className="my-auto flex flex-col items-center justify-center gap-2 py-4">
        <div
          className="flex h-12 w-12 items-center justify-center border-2"
          style={{
            background: 'var(--accent-primary)',
            color: 'var(--text-on-accent)',
            borderColor: 'var(--border-sharp)',
          }}
        >
          {isCart ? <ShoppingCart className="h-6 w-6" /> : <Layers className="h-6 w-6" />}
        </div>
        <span className="font-display text-2xl tracking-wider uppercase">{mission.title}</span>
      </div>
      <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
        <span>{mission.techStack.slice(0, 3).join(' · ')}</span>
        <span>OPEN BRIEFING</span>
      </div>
    </div>
  );
};

export const MissionsSection: React.FC = () => {
  const { theme, reducedMotion, audio } = usePersonaTheme();
  const [selectedMission, setSelectedMission] = useState<ProjectMission | null>(null);

  const openMission = (mission: ProjectMission) => {
    audio.playConfirm();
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
              className="persona-heading mt-2 block text-4xl sm:text-5xl"
              style={{ color: 'var(--text-primary)' }}
            >
              FEATURED MISSIONS
            </h2>
          </div>
          <p
            className="font-mono-hud flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--text-primary)' }}
          >
            <Crosshair className="h-4 w-4" style={{ color: 'var(--text-highlight)' }} />
            SELECT ANY CARD FOR BRIEFING
          </p>
        </div>

        {/* Skewed Interactive Card Deck */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((mission, idx) => (
            <motion.button
              key={mission.id}
              type="button"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.24, delay: idx * 0.04 }}
              onMouseEnter={() => audio.playTick()}
              onClick={() => openMission(mission)}
              className="persona-panel persona-cutout persona-panel-interactive group flex flex-col overflow-hidden text-left cursor-pointer"
              style={{
                transform:
                  !reducedMotion && theme === 'p5'
                    ? idx % 2 === 0
                      ? 'rotate(-1deg)'
                      : 'rotate(0.8deg)'
                    : 'none',
              }}
            >
              {/* Visual Preview */}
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
                  <span>{mission.rank}</span>
                </span>
                <span
                  className="font-mono-hud absolute right-3 top-3 px-2 py-0.5 text-[10px] font-bold uppercase"
                  style={{
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '2px solid var(--border-sharp)',
                  }}
                >
                  {mission.status}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <span
                    className="font-mono-hud block text-[10px] font-bold tracking-widest uppercase"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {mission.codename}
                  </span>
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <h3
                      className="font-display text-2xl tracking-wide uppercase"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {mission.title}
                    </h3>
                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{ color: 'var(--text-highlight)' }}
                    />
                  </div>
                  <p
                    className="font-mono-hud mt-0.5 text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-highlight)' }}
                  >
                    {mission.role}
                  </p>
                  <p
                    className="mt-2.5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {mission.briefing}
                  </p>
                </div>

                <div
                  className="mt-4 flex flex-wrap gap-1.5 pt-3"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  {mission.techStack.map((tech) => (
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
