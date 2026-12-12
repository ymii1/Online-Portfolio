import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, Layers, ShoppingCart } from 'lucide-react';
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
  const [imgLoaded, setImgLoaded] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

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
    }
    audio.playConfirm();
    onSelect(mission);
  };

  // Direct DOM tilt & glare updates -> ZERO React re-renders during hover!
  const handleCleanTiltMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 8;
    const ry = (px - 0.5) * 8;
    cardRef.current.style.transition = 'transform 90ms ease-out';
    cardRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(0)}% ${(py * 100).toFixed(0)}%, color-mix(in srgb, var(--accent-primary) 13%, transparent) 0%, transparent 62%)`;
    }
  };

  const handleCleanTiltLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 260ms ease-out';
      cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  if (!isPersonaMode) {
    return (
      <div style={{ perspective: '900px' }} className="h-full">
        <article
          ref={cardRef}
          data-mission-id={mission.id}
          onMouseMove={handleCleanTiltMove}
          onMouseLeave={handleCleanTiltLeave}
          className="persona-card persona-panel persona-panel-interactive group relative flex h-full w-full flex-col overflow-hidden text-left"
          style={{
            transform: 'rotateX(0deg) rotateY(0deg)',
            transition: 'transform 260ms ease-out',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Soft interactive 3D specular glare sheen (updated via DOM ref) */}
          {!reducedMotion && (
            <div
              ref={glareRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
              style={{ opacity: 0 }}
            />
          )}

          {/* Clickable Preview + Summary area opens full details modal */}
          <div
            role="button"
            tabIndex={0}
            onClick={handleClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleClick();
              }
            }}
            aria-label={`${mission.title} — ${mission.role}. View full project details.`}
            className="flex flex-1 flex-col cursor-pointer"
          >
            <div
              className="relative aspect-[16/10] w-full overflow-hidden border-b"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}
            >
              {mission.image ? (
                <img
                  ref={(el) => {
                    if (el?.complete && !imgLoaded) setImgLoaded(true);
                  }}
                  src={mission.image}
                  alt={`${mission.title} screenshot`}
                  loading="eager"
                  decoding="async"
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgLoaded(true)}
                  className={`h-full w-full object-cover object-top transition-all duration-300 group-hover:scale-[1.03] ${
                    imgLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ) : (
                <MissionFallbackVisual mission={mission} />
              )}
              {mission.liveDemoUrl && (
                <a
                  href={mission.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-mono-hud absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase shadow-sm transition-transform hover:scale-105"
                  style={{
                    background: 'var(--accent-primary)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  Live Demo
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              )}
            </div>

            <div className="flex flex-1 flex-col p-5 pb-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {mission.title}
                </h3>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  style={{ color: 'var(--accent-primary)' }}
                />
              </div>
              <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {mission.role}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {mission.briefing}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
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
          </div>

          {/* Direct Action Bar: Live Demo opens the website directly; GitHub opens the repo */}
          <div
            className="relative z-20 flex flex-wrap items-center gap-2 px-5 pb-4 pt-3"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            {mission.liveDemoUrl && (
              <a
                href={mission.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="persona-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                style={{
                  background: 'var(--accent-primary)',
                  color: 'var(--text-on-accent)',
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            )}

            {mission.githubUrl && (
              <a
                href={mission.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="persona-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                style={
                  mission.liveDemoUrl
                    ? {
                        background: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }
                    : {
                        background: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                      }
                }
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
            )}

            <button
              type="button"
              onClick={handleClick}
              className="persona-btn ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                background: 'transparent',
                color: 'var(--text-muted)',
              }}
            >
              Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </article>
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
                  ref={(el) => {
                    if (el?.complete && !imgLoaded) setImgLoaded(true);
                  }}
                  src={mission.image}
                  alt={`${mission.title} screenshot`}
                  loading="eager"
                  decoding="async"
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgLoaded(true)}
                  className={`h-full w-full object-cover object-top transition-opacity duration-200 ${
                    imgLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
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
