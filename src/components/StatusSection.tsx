import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Download, MapPin, ShieldCheck, User } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';
import { SocialStatsRadar } from './SocialStatsRadar';

interface StatusSectionProps {
  onGoToMissions: () => void;
}

export const StatusSection: React.FC<StatusSectionProps> = ({ onGoToMissions }) => {
  const { theme, reducedMotion } = usePersonaTheme();

  return (
    <section id="status" className="relative z-10 py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Hero / Identity Column */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="persona-badge px-3 py-1 text-xs">
                <span>STATUS // {PROFILE.codename}</span>
              </span>
              <span
                className="font-mono-hud inline-flex items-center gap-1.5 text-xs font-bold tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                {PROFILE.location}
              </span>
            </div>

            {/* Portrait + Name Lockup */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* Angled Portrait Frame Placeholder */}
              <div
                className="relative shrink-0"
                style={{
                  transform:
                    !reducedMotion && theme === 'p5'
                      ? 'rotate(-3deg)'
                      : !reducedMotion && theme === 'p3'
                        ? 'skewX(-4deg)'
                        : 'none',
                }}
              >
                <div
                  className="persona-card flex h-32 w-28 sm:h-36 sm:w-32 flex-col items-center justify-center overflow-hidden p-2"
                  style={{
                    borderColor: 'var(--border-strong)',
                    background: 'var(--bg-elevated)',
                  }}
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
                        className="flex h-14 w-14 items-center justify-center rounded-full border-2"
                        style={{
                          borderColor: 'var(--accent)',
                          background: 'var(--accent-soft)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <User className="h-7 w-7" />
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
                <span
                  className="persona-badge absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[9px] whitespace-nowrap"
                >
                  <span>LV. 02 BSIT</span>
                </span>
              </div>

              <div className="min-w-0">
                <h1
                  className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-wide uppercase"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {PROFILE.name}
                </h1>
                <p
                  className="mt-2 font-mono-hud text-sm sm:text-base font-bold tracking-wider uppercase"
                  style={{ color: 'var(--accent)' }}
                >
                  {PROFILE.title}
                </p>
                <p
                  className="mt-1 text-xs sm:text-sm font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {PROFILE.affiliation}
                </p>
              </div>
            </div>

            {/* Bio Panel */}
            <div className="persona-card p-5 sm:p-6">
              <div className="mb-2 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <span
                  className="font-mono-hud text-xs font-bold tracking-wider uppercase"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {PROFILE.availability}
                </span>
              </div>
              <p
                className="text-base leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {PROFILE.bio}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={PROFILE.resumeUrl}
                  download
                  onMouseEnter={() => sfx.play('tick')}
                  onClick={() => sfx.play('confirm')}
                  className="persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase"
                  style={{
                    background: 'var(--accent)',
                    color: 'var(--text-on-accent)',
                    border: '2px solid var(--border-strong)',
                  }}
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>

                <button
                  type="button"
                  onMouseEnter={() => sfx.play('tick')}
                  onClick={() => {
                    sfx.play('confirm');
                    onGoToMissions();
                  }}
                  className="persona-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase cursor-pointer"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: '2px solid var(--border-strong)',
                  }}
                >
                  View Missions
                  <ArrowDownRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Experience & Academic Record Strip */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PROFILE.timeline.map((entry) => (
                <div
                  key={entry.title}
                  className="persona-card p-4"
                >
                  <span
                    className="font-mono-hud block text-[10px] font-bold tracking-wider"
                    style={{ color: 'var(--accent)' }}
                  >
                    {entry.period}
                  </span>
                  <h3
                    className="mt-1 font-display text-lg tracking-wide uppercase"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {entry.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {entry.org}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {entry.highlight}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: 5-Axis Social Stats Radar */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <SocialStatsRadar stats={PROFILE.socialStats} />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
