import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Copy, Download, ExternalLink, FileText, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';

interface CallingCardModalProps {
  open: boolean;
  onClose: () => void;
}

const RANSOM_TEXT = 'TAKE YOUR RESUME';

export const CallingCardModal: React.FC<CallingCardModalProps> = ({ open, onClose }) => {
  const { theme, isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [copiedPitch, setCopiedPitch] = useState(false);

  const liveProjects = PROJECTS.filter((p) => Boolean(p.liveDemoUrl)).slice(0, 3);

  const handleCopyPitch = async () => {
    const pitchText = `${PROFILE.name} — ${PROFILE.title}\nPortfolio: https://ymii1.github.io/Online-Portfolio/\nLive Demos: PrintPro (http://printproshop.onlinewebshop.net) · QuickCart (https://quickcartapp.vercel.app/) · FitFuel (https://ymii1.github.io/FitFuel/)\nContact: ${PROFILE.email}`;
    try {
      await navigator.clipboard.writeText(pitchText);
      audio.playConfirm();
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2600);
    } catch {
      audio.playTick();
    }
  };

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose, audio]);

  if (typeof document === 'undefined') return null;

  const modeTag = !isPersonaMode
    ? 'RESUME PREVIEW'
    : theme === 'p5'
      ? 'PHANTOM CALLING CARD // CV'
      : theme === 'p3'
        ? 'REQUEST ARCHIVE // SEES DOSSIER'
        : 'BROADCAST INTEL // MIDNIGHT CHANNEL';

  const headline = !isPersonaMode
    ? 'Resume Overview'
    : theme === 'p3'
      ? 'REQUEST ARCHIVE'
      : theme === 'p4'
        ? 'BROADCAST INTEL'
        : RANSOM_TEXT;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="calling-card-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            audio.playTick();
            onClose();
          }}
          className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6"
          style={{
            background: 'color-mix(in srgb, var(--bg-base) 80%, black 20%)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : theme === 'p5'
                  ? { opacity: 0, scale: 0.85, rotate: -6, y: 24 }
                  : { opacity: 0, scale: 0.92, y: 20 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : theme === 'p5'
                  ? { opacity: 1, scale: 1, rotate: -1, y: 0 }
                  : { opacity: 1, scale: 1, rotate: 0, y: 0 }
            }
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="persona-panel persona-active-frame relative max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8"
            style={{
              background: theme === 'p5' ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: theme === 'p5' ? 'var(--text-on-accent)' : 'var(--text-primary)',
            }}
          >
            {/* P4 Top Stripe Accent */}
            {theme === 'p4' && (
              <div className="p4-stripe-bar -mx-6 -mt-6 mb-5 sm:-mx-8 sm:-mt-8" aria-hidden="true" />
            )}

            {/* Header Row */}
            <div className="flex items-start justify-between gap-4">
              <span
                className="font-mono-hud inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
                style={{
                  background: theme === 'p5' ? 'var(--bg-base)' : 'var(--accent-primary)',
                  color: theme === 'p5' ? 'var(--text-primary)' : 'var(--text-on-accent)',
                  border: '2px solid var(--border-sharp)',
                }}
              >
                <FileText className="h-3.5 w-3.5" />
                {modeTag}
              </span>

              <button
                type="button"
                aria-label="Close resume preview"
                onClick={() => {
                  audio.playTick();
                  onClose();
                }}
                className="persona-btn flex h-10 w-10 shrink-0 items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-base)',
                  color: 'var(--text-primary)',
                  border: '2px solid var(--border-sharp)',
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* P5 Ransom-Note Cutout Headline vs. P3/P4 Stylized Header */}
            <div className="mt-5">
              {theme === 'p5' ? (
                <h2
                  id="calling-card-title"
                  aria-label={RANSOM_TEXT}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2"
                >
                  {RANSOM_TEXT.split(' ').map((word, wIdx) => (
                    <span key={word} className="inline-flex items-center gap-1" aria-hidden="true">
                      {word.split('').map((ch, cIdx) => {
                        const idx = wIdx * 5 + cIdx;
                        return (
                          <span
                            key={cIdx}
                            className="font-display inline-flex h-10 w-8 items-center justify-center text-2xl sm:h-11 sm:w-9 sm:text-3xl"
                            style={{
                              background: idx % 2 === 0 ? 'var(--bg-base)' : 'var(--accent-secondary)',
                              color: idx % 2 === 0 ? 'var(--text-primary)' : 'var(--bg-base)',
                              border: '2px solid var(--bg-base)',
                              transform: reducedMotion
                                ? 'none'
                                : `rotate(${idx % 3 === 0 ? -5 : idx % 3 === 1 ? 4 : -2}deg)`,
                            }}
                          >
                            {ch}
                          </span>
                        );
                      })}
                    </span>
                  ))}
                </h2>
              ) : (
                <h2
                  id="calling-card-title"
                  className="persona-heading text-4xl sm:text-5xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {headline}
                </h2>
              )}
            </div>

            {/* Inner Stylized CV Dossier Sheet */}
            <div
              className="mt-5 border-2 p-5"
              style={{
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-sharp)',
              }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3" style={{ borderBottom: '2px solid var(--border-subtle)' }}>
                <div>
                  <h3 className="font-display text-2xl tracking-wide uppercase">
                    {PROFILE.name}
                  </h3>
                  <p className="font-mono-hud text-xs font-bold uppercase" style={{ color: 'var(--text-highlight)' }}>
                    {PROFILE.title}
                  </p>
                </div>
                <span className="font-mono-hud text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                  ATS 1-PAGE PDF
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {PROFILE.bio}
              </p>

              {/* Key Highlights */}
              <ul className="mt-4 space-y-2">
                {PROFILE.timeline.map((item) => (
                  <li key={item.title} className="flex items-start gap-2 text-sm">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--text-highlight)' }}
                    />
                    <span>
                      <strong>{item.title}:</strong> {item.highlight}
                    </span>
                  </li>
                ))}
                {PROFILE.certifications.map((cert) => (
                  <li key={cert.id} className="flex items-start gap-2 text-sm">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--text-highlight)' }}
                    />
                    <span>
                      <strong>{cert.title}</strong> ({cert.issuer} · {cert.issued})
                      {cert.credentialUrl && (
                        <>
                          {' · '}
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => audio.playConfirm()}
                            className="font-semibold underline underline-offset-2"
                            style={{ color: 'var(--text-highlight)' }}
                          >
                            Verify on Credly ↗
                          </a>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Live Deployed Demos */}
              <div className="mt-4">
                <span
                  className="font-mono-hud block text-[10px] font-bold tracking-widest uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {isPersonaMode ? 'CLEARED LIVE TARGETS' : 'LIVE DEPLOYED BUILDS'}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {liveProjects.map((proj) => (
                    <a
                      key={proj.id}
                      href={proj.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => audio.playTick()}
                      onClick={() => audio.playConfirm()}
                      className="font-mono-hud inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-bold transition-transform hover:-translate-y-0.5"
                      style={{
                        background: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        borderColor: 'var(--border-sharp)',
                      }}
                    >
                      {proj.title.split(' — ')[0]}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Skill Stamps */}
              <div className="mt-4">
                <span
                  className="font-mono-hud block text-[10px] font-bold tracking-widest uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  VERIFIED SKILL STAMPS
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PROFILE.skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="persona-badge px-2.5 py-0.5 text-[10px]"
                    >
                      <span>{skill.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Download & View Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.resumeUrl}
                download
                onMouseEnter={() => audio.playTick()}
                onClick={() => audio.playConfirm()}
                className="persona-btn persona-active-frame inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase"
                style={{
                  background: theme === 'p5' ? 'var(--bg-base)' : 'var(--accent-primary)',
                  color: theme === 'p5' ? 'var(--text-primary)' : 'var(--text-on-accent)',
                }}
              >
                <Download className="h-4 w-4" />
                Download PDF Resume
              </a>

              <a
                href="./resume.html"
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => audio.playTick()}
                onClick={() => audio.playConfirm()}
                className="persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase"
                style={{
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '2px solid var(--border-sharp)',
                }}
              >
                <ExternalLink className="h-4 w-4" />
                Open Full Preview
              </a>
              <button
                type="button"
                onMouseEnter={() => audio.playTick()}
                onClick={handleCopyPitch}
                className="persona-btn inline-flex items-center gap-2 px-4 py-2.5 font-display text-base tracking-wider uppercase cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '2px solid var(--border-sharp)',
                }}
              >
                {copiedPitch ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedPitch ? 'Pitch Copied!' : 'Copy Pitch & Link'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
