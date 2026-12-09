import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import { ProjectMission } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';

interface MissionBriefingModalProps {
  mission: ProjectMission | null;
  onClose: () => void;
}

export const MissionBriefingModal: React.FC<MissionBriefingModalProps> = ({
  mission,
  onClose,
}) => {
  const { reducedMotion } = usePersonaTheme();

  useEffect(() => {
    if (!mission) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        sfx.play('cancel');
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mission, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {mission && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mission-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            sfx.play('cancel');
            onClose();
          }}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
          style={{ background: 'rgba(0, 0, 0, 0.76)', backdropFilter: 'blur(6px)' }}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="persona-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
            }}
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="persona-badge px-2.5 py-0.5 text-[11px]">
                    <span>{mission.code} // BRIEFING</span>
                  </span>
                  <span
                    className="font-mono-hud px-2 py-0.5 text-[11px] font-bold uppercase"
                    style={{
                      background: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      border: '1.5px solid var(--border-subtle)',
                    }}
                  >
                    {mission.status}
                  </span>
                </div>

                <h3
                  id="mission-modal-title"
                  className="font-display mt-2 text-3xl sm:text-4xl tracking-wide uppercase"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {mission.title}
                </h3>
                <p
                  className="font-mono-hud text-xs sm:text-sm font-bold uppercase tracking-wider"
                  style={{ color: 'var(--accent)' }}
                >
                  {mission.role} · {mission.type}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close mission briefing"
                onClick={() => {
                  sfx.play('cancel');
                  onClose();
                }}
                className="persona-btn flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '2px solid var(--border-strong)',
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Preview Visual */}
            {mission.image && (
              <div
                className="mt-5 overflow-hidden border-2"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <img
                  src={mission.image}
                  alt={`${mission.title} interface screenshot`}
                  className="aspect-[16/9] w-full object-cover object-top"
                />
              </div>
            )}

            {/* Overview */}
            <div className="mt-5">
              <h4
                className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                MISSION OVERVIEW
              </h4>
              <p
                className="mt-1.5 text-sm sm:text-base leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {mission.overview}
              </p>
            </div>

            {/* Tech Stack */}
            <div className="mt-5">
              <h4
                className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                EQUIPPED TECH STACK
              </h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {mission.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-hud px-2.5 py-1 text-xs font-bold"
                    style={{
                      background: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      border: '1.5px solid var(--border-subtle)',
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Key Features */}
            <div className="mt-5">
              <h4
                className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                KEY OBJECTIVES &amp; FEATURES
              </h4>
              <ul className="mt-2.5 space-y-2">
                {mission.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--accent)' }}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Links */}
            <div
              className="mt-6 flex flex-wrap items-center gap-3 pt-5"
              style={{ borderTop: '1.5px solid var(--border-subtle)' }}
            >
              <a
                href={mission.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => sfx.play('tick')}
                onClick={() => sfx.play('confirm')}
                className="persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase"
                style={{
                  background: 'var(--accent)',
                  color: 'var(--text-on-accent)',
                  border: '2px solid var(--border-strong)',
                }}
              >
                <Github className="h-4 w-4" />
                GitHub Repo
              </a>

              {mission.liveDemoUrl && (
                <a
                  href={mission.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => sfx.play('tick')}
                  onClick={() => sfx.play('confirm')}
                  className="persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: '2px solid var(--border-strong)',
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
