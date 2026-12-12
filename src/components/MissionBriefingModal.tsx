import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import { ProjectMission } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';

interface MissionBriefingModalProps {
  mission: ProjectMission | null;
  onClose: () => void;
}

export const MissionBriefingModal: React.FC<MissionBriefingModalProps> = ({
  mission,
  onClose,
}) => {
  const { reducedMotion, audio } = usePersonaTheme();

  useEffect(() => {
    if (!mission) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        audio.playTick();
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
  }, [mission, onClose, audio]);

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
            audio.playTick();
            onClose();
          }}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
          style={{
            background: 'color-mix(in srgb, var(--bg-base) 76%, black 24%)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="persona-panel persona-active-frame relative max-h-[88vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8"
            style={{ background: 'var(--bg-surface)' }}
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="persona-badge px-2.5 py-0.5 text-[11px]">
                    <span>
                      {mission.arcanaNumeral} - {mission.arcanaName}
                    </span>
                  </span>
                  <span
                    className="font-mono-hud px-2 py-0.5 text-[11px] font-bold uppercase"
                    style={{
                      background: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      border: '1.5px solid var(--border-sharp)',
                    }}
                  >
                    {mission.rank}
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
                  className="persona-heading mt-2.5 text-3xl sm:text-4xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {mission.title}
                </h3>
                <p
                  className="font-mono-hud mt-1 text-xs sm:text-sm font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {mission.codename} · TARGET: {mission.target}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close mission briefing"
                onClick={() => {
                  audio.playTick();
                  onClose();
                }}
                className="persona-btn flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '2px solid var(--border-sharp)',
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

            {/* Briefing */}
            <div className="mt-5">
              <h4
                className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                MISSION BRIEFING
              </h4>
              <p
                className="mt-1.5 text-sm sm:text-base leading-relaxed"
                style={{ color: 'var(--text-primary)' }}
              >
                {mission.briefing}
              </p>
            </div>

            {/* Objectives */}
            <div className="mt-5">
              <h4
                className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                KEY OBJECTIVES
              </h4>
              <ul className="mt-2.5 space-y-2">
                {mission.objectives.map((obj) => (
                  <li
                    key={obj}
                    className="flex items-start gap-2.5 text-sm"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--text-highlight)' }}
                    />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack */}
            <div className="mt-5">
              <h4
                className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                TECH STACK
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

            {/* Action Links */}
            <div
              className="mt-6 flex flex-wrap items-center gap-3 pt-5"
              style={{ borderTop: '2px solid var(--border-subtle)' }}
            >
              {mission.liveDemoUrl && (
                <a
                  href={mission.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => audio.playConfirm()}
                  className="persona-btn persona-active-frame inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase"
                  style={{
                    background: 'var(--accent-primary)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              )}

              {mission.githubUrl ? (
                <a
                  href={mission.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => audio.playConfirm()}
                  className={`persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase ${
                    mission.liveDemoUrl ? '' : 'persona-active-frame'
                  }`}
                  style={
                    mission.liveDemoUrl
                      ? {
                          background: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                          border: '2px solid var(--border-sharp)',
                        }
                      : {
                          background: 'var(--accent-primary)',
                          color: 'var(--text-on-accent)',
                        }
                  }
                >
                  <Github className="h-4 w-4" />
                  GitHub Repo
                </a>
              ) : (
                <span
                  className="font-mono-hud inline-flex items-center px-3 py-2 text-xs font-medium uppercase tracking-wider"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  Private / Team Repository
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
