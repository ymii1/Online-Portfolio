import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Layers, ShoppingCart } from 'lucide-react';
import { ProjectMission } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';

interface ProjectCardProps {
  mission: ProjectMission;
  index: number;
  onSelect: (mission: ProjectMission) => void;
}

const ArcanaSigil: React.FC<{ numeral: ProjectMission['arcanaNumeral'] }> = ({ numeral }) => {
  return (
    <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true">
      <rect
        x="12"
        y="12"
        width="56"
        height="56"
        transform="rotate(45 40 40)"
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
      />
      <circle
        cx="40"
        cy="40"
        r="24"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <text
        x="40"
        y="46"
        textAnchor="middle"
        className="font-display text-2xl"
        style={{ fill: 'var(--text-primary)' }}
      >
        {numeral}
      </text>
    </svg>
  );
};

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
      <div
        className="flex items-center justify-between text-[10px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <span>{mission.techStack.slice(0, 3).join(' · ')}</span>
        <span>ARCANA {mission.arcanaNumeral}</span>
      </div>
    </div>
  );
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ mission, index, onSelect }) => {
  const { theme, isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
  });

  const canFlip = isPersonaMode && !reducedMotion;

  const handleEnter = () => {
    if (canFlip) {
      setFlipped(true);
      audio.playCardFlip();
    } else if (isPersonaMode) {
      audio.playTick();
    }
  };

  const handleLeave = () => {
    setFlipped(false);
  };

  const handleClick = () => {
    if (isPersonaMode) {
      audio.playCardFlip();
      audio.playConfirm();
    }
    onSelect(mission);
  };

  const handleCleanTiltMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleCleanTiltLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  if (!isPersonaMode) {
    return (
      <div style={{ perspective: '900px' }} className="h-full">
        <button
          type="button"
          data-mission-id={mission.id}
          onClick={handleClick}
          onMouseMove={handleCleanTiltMove}
          onMouseLeave={handleCleanTiltLeave}
          aria-label={`${mission.title} — ${mission.role}. View project details.`}
          className="persona-card persona-panel persona-panel-interactive group relative flex h-full w-full flex-col overflow-hidden text-left cursor-pointer"
          style={{
            transform:
              !reducedMotion && tilt.active
                ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-3px)`
                : 'rotateX(0deg) rotateY(0deg)',
            transition: tilt.active ? 'transform 90ms ease-out' : 'transform 260ms ease-out',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Soft interactive 3D specular glare sheen */}
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(circle at ${tilt.gx.toFixed(0)}% ${tilt.gy.toFixed(0)}%, color-mix(in srgb, var(--accent-primary) 13%, transparent) 0%, transparent 62%)`,
              }}
            />
          )}

          <div
            className="relative aspect-[16/10] w-full overflow-hidden border-b"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}
          >
            {mission.image ? (
              <img
                src={mission.image}
                alt={`${mission.title} screenshot`}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <MissionFallbackVisual mission={mission} />
            )}
            {mission.liveDemoUrl && (
              <span
                className="font-mono-hud absolute right-2.5 top-2.5 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase shadow-sm"
                style={{
                  background: 'var(--accent-primary)',
                  color: 'var(--text-on-accent)',
                }}
              >
                Live Demo
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {mission.title}
                </h3>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  style={{ color: 'var(--accent-primary)' }}
                />
              </div>
              <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {mission.role}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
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
                  className="font-mono-hud rounded px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.24, delay: index * 0.04 }}
      className="tarot-perspective"
      style={{
        transform:
          !reducedMotion && theme === 'p5'
            ? index % 2 === 0
              ? 'rotate(-1deg)'
              : 'rotate(0.8deg)'
            : 'none',
      }}
    >
      <button
        type="button"
        data-mission-id={mission.id}
        data-flipped={flipped ? 'true' : 'false'}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
        onClick={handleClick}
        aria-label={`${mission.title} — Arcana ${mission.arcanaNumeral} ${mission.arcanaName}. Open mission briefing.`}
        className={`persona-card group block min-h-[385px] w-full text-left cursor-pointer ${
          flipped && !reducedMotion ? 'tarot-card-flipped' : ''
        }`}
      >
        <div className="tarot-inner min-h-[385px]">
          {/* ─── FRONT FACE: MISSION SUMMARY ─── */}
          <div className="tarot-face persona-panel flex h-full min-h-[385px] flex-col overflow-hidden">
            <div
              className="relative aspect-[16/10] w-full overflow-hidden border-b-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {mission.image ? (
                <img
                  src={mission.image}
                  alt={`${mission.title} screenshot`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <MissionFallbackVisual mission={mission} />
              )}

              <span className="persona-badge absolute left-3 top-3 px-2 py-0.5 text-[10px]">
                <span>
                  {mission.arcanaNumeral} - {mission.arcanaName}
                </span>
              </span>
              <span
                className="font-mono-hud absolute right-3 top-3 px-2 py-0.5 text-[10px] font-bold uppercase"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '2px solid var(--border-sharp)',
                }}
              >
                {mission.rank}
              </span>
            </div>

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
                    className="h-5 w-5 shrink-0"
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
                  className="mt-2.5 line-clamp-3 text-sm leading-relaxed"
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
          </div>

          {/* ─── BACK FACE: MAJOR ARCANA TAROT CARD ─── */}
          <div
            className="tarot-face tarot-back persona-panel persona-active-frame flex flex-col items-center justify-between p-6 text-center"
            style={{ background: 'var(--bg-surface)' }}
          >
            <div className="flex w-full items-center justify-between font-mono-hud text-[10px] font-bold uppercase">
              <span style={{ color: 'var(--text-muted)' }}>MAJOR ARCANA</span>
              <span className="persona-badge px-2 py-0.5 text-[10px]">
                <span>{mission.rank}</span>
              </span>
            </div>

            <div className="my-auto flex flex-col items-center py-4">
              <ArcanaSigil numeral={mission.arcanaNumeral} />
              <span
                className="font-mono-hud mt-3 text-xs font-bold tracking-[0.2em] uppercase"
                style={{ color: 'var(--text-highlight)' }}
              >
                {mission.arcanaNumeral} — {mission.arcanaName}
              </span>
              <h3
                className="persona-heading mt-1.5 text-3xl"
                style={{ color: 'var(--text-primary)' }}
              >
                {mission.title}
              </h3>
              <p
                className="font-mono-hud mt-1 text-[11px] font-bold uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {mission.codename}
              </p>
            </div>

            <div
              className="persona-btn flex w-full items-center justify-center gap-2 py-2.5 font-display text-lg tracking-wider uppercase"
              style={{
                background: 'var(--accent-primary)',
                color: 'var(--text-on-accent)',
                border: '2px solid var(--border-sharp)',
              }}
            >
              OPEN BRIEFING
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </button>
    </motion.div>
  );
};
