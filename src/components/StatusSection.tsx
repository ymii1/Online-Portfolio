import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, FileText, MapPin, ShieldCheck, User } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';
import { SocialStatsRadar } from './SocialStatsRadar';
import { CallingCardModal } from './CallingCardModal';
import { Mini3DCube } from './Mini3DCube';
import { emitCatWorldEvent } from '../utils/catEvents';

interface StatusSectionProps {
  onGoToMissions: () => void;
  onGoToContact: () => void;
  onOpenSecretTerminal: () => void;
  onCubeSecretSpin: () => void;
}

export const StatusSection: React.FC<StatusSectionProps> = ({
  onGoToMissions,
  onGoToContact,
  onOpenSecretTerminal,
  onCubeSecretSpin,
}) => {
  const { theme, isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [callingCardOpen, setCallingCardOpen] = useState(false);
  const [nameTapCount, setNameTapCount] = useState(0);

  const handleSecretNameClick = () => {
    const next = nameTapCount + 1;
    if (next >= 5) {
      setNameTapCount(0);
      onOpenSecretTerminal();
    } else {
      setNameTapCount(next);
    }
  };

  const resumeCtaLabel = !isPersonaMode
    ? 'Resume'
    : theme === 'p5'
      ? 'TAKE RESUME'
      : 'ACQUIRE RESUME';

  return (
    <section id="status" className="relative z-10 py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Hero / Identity Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="lg:col-span-7 flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              {isPersonaMode ? (
                <span className="persona-badge px-3 py-1 text-xs">
                  <span>STATUS // {PROFILE.codename}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: 'var(--accent-primary)' }}
                    aria-hidden="true"
                  />
                  Available for Freelance Projects
                </span>
              )}
              <span
                className="font-mono-hud inline-flex items-center gap-1.5 text-xs font-medium tracking-wide"
                style={{ color: 'var(--text-muted)' }}
              >
                <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--text-highlight)' }} />
                {PROFILE.location}
              </span>
            </div>

            {/* Angled Portrait Frame (Persona) or Interactive 3D Tech Cube (Clean Mode) + Identity Lockup */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {!isPersonaMode && <Mini3DCube onSecretSpin={onCubeSecretSpin} />}
              {isPersonaMode && (
                <div
                  className="relative shrink-0"
                  style={{
                    transform:
                      !reducedMotion && theme === 'p5'
                        ? 'rotate(-3deg)'
                        : !reducedMotion && theme === 'p3'
                          ? 'skewX(-6deg)'
                          : 'none',
                  }}
                >
                  <div
                    className="persona-panel flex h-32 w-28 sm:h-36 sm:w-32 flex-col items-center justify-center overflow-hidden p-2"
                    style={{ background: 'var(--bg-elevated)' }}
                  >
                    {PROFILE.portrait.imageUrl ? (
                      <img
                        src={PROFILE.portrait.imageUrl}
                        alt={PROFILE.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center">
                        <div
                          className="flex h-12 w-12 items-center justify-center border-2"
                          style={{
                            borderColor: 'var(--border-sharp)',
                            background: 'var(--accent-primary)',
                            color: 'var(--text-on-accent)',
                          }}
                        >
                          <User className="h-6 w-6" />
                        </div>
                        <span
                          className="font-display mt-2 text-xl tracking-widest"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {PROFILE.portrait.initials}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="persona-badge absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[10px] whitespace-nowrap">
                    <span>{PROFILE.portrait.badge}</span>
                  </span>
                </div>
              )}

              <div className="min-w-0">
                <h1
                  onClick={handleSecretNameClick}
                  title="Alcaeus Lucero"
                  className={`persona-heading leading-[1.02] select-none cursor-pointer ${
                    isPersonaMode
                      ? 'text-5xl sm:text-6xl lg:text-7xl'
                      : 'text-4xl sm:text-5xl'
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {PROFILE.name}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {isPersonaMode ? (
                    <span className="persona-badge px-2.5 py-0.5 text-xs">
                      <span>{PROFILE.title}</span>
                    </span>
                  ) : (
                    <p className="text-base sm:text-lg font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      {PROFILE.title}
                    </p>
                  )}
                </div>
                <p
                  className="mt-1.5 text-xs sm:text-sm font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {PROFILE.affiliation}
                </p>
              </div>
            </div>

            {/* Sharp Bio Block (body copy strictly upright) */}
            <div className="persona-panel p-5 sm:p-6">
              <div className="mb-2.5 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--text-highlight)' }} />
                <span
                  className="font-mono-hud text-xs font-bold tracking-wider uppercase"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {PROFILE.availability}
                </span>
              </div>
              <p className="text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {PROFILE.bio}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => {
                    audio.playConfirm();
                    onGoToContact();
                  }}
                  className="persona-btn persona-active-frame inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase cursor-pointer"
                  style={{
                    background: 'var(--accent-primary)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  Start a Project
                  <ArrowDownRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => {
                    audio.playConfirm();
                    onGoToMissions();
                  }}
                  className="persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase cursor-pointer"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: '2px solid var(--border-sharp)',
                  }}
                >
                  View Work
                </button>

                <button
                  type="button"
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => {
                    audio.playConfirm();
                    setCallingCardOpen(true);
                    emitCatWorldEvent({ type: 'resume-open' });
                  }}
                  className="persona-btn inline-flex items-center gap-2 px-4 py-2.5 font-display text-base tracking-wider uppercase cursor-pointer"
                  style={{
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '2px solid var(--border-sharp)',
                  }}
                >
                  <FileText className="h-4 w-4" />
                  {resumeCtaLabel}
                </button>
              </div>
            </div>

            {/* Experience & Academic Record */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PROFILE.timeline.map((entry) => (
                <div key={entry.title} className="persona-panel p-4">
                  <span
                    className="font-mono-hud block text-[10px] font-bold tracking-wider"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {entry.period}
                  </span>
                  <h3
                    className="mt-1 font-display text-lg tracking-wide uppercase"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {entry.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-highlight)' }}>
                    {entry.org}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {entry.highlight}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: 5-Axis Social Stats Radar */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.06 }}
            className="lg:col-span-5"
          >
            <SocialStatsRadar stats={PROFILE.socialStats} />
          </motion.div>
        </div>
      </div>

      <CallingCardModal
        open={callingCardOpen}
        onClose={() => setCallingCardOpen(false)}
      />
    </section>
  );
};
