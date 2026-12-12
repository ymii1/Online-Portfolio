import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

interface LevelProgressProps {
  activeSection: string;
}

export const LevelProgress: React.FC<LevelProgressProps> = ({ activeSection }) => {
  const { reducedMotion, audio } = usePersonaTheme();
  const [progress, setProgress] = useState<number>(0);
  const [showLevelUp, setShowLevelUp] = useState<boolean>(false);
  const prevSectionRef = useRef<string>(activeSection);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      setProgress(pct);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    if (prevSectionRef.current === activeSection) return;
    prevSectionRef.current = activeSection;

    setShowLevelUp(true);
    audio.playLevelUp();

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setShowLevelUp(false);
    }, 1600);

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [activeSection, audio]);

  const numericLevel = Math.min(99, Math.max(1, Math.round(1 + (progress / 100) * 98)));
  const isMax = progress >= 98;
  const levelLabel = isMax
    ? 'LV. 99 // MAX'
    : `LV. ${String(numericLevel).padStart(2, '0')}`;

  return (
    <div
      role="progressbar"
      aria-label="Portfolio XP Scroll Progress"
      aria-valuemin={1}
      aria-valuemax={99}
      aria-valuenow={numericLevel}
      className="pointer-events-none fixed inset-x-0 top-0 z-[65]"
    >
      {/* Top XP Gauge Bar */}
      <div
        className="relative h-2 w-full overflow-hidden"
        style={{
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-sharp)',
        }}
      >
        <div
          className="h-full"
          style={{
            width: `${progress.toFixed(1)}%`,
            background: 'var(--accent-primary)',
            transition: reducedMotion ? 'none' : 'width 100ms linear',
          }}
        />
      </div>

      {/* Floating Compact Level Pill + LEVEL UP! Callout (hidden on narrow phones to keep mobile header uncluttered) */}
      <div className="mx-auto hidden max-w-6xl items-center justify-end gap-2 px-4 pt-1 sm:flex sm:px-6">
        <AnimatePresence>
          {showLevelUp && (
            <motion.div
              key={activeSection}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 16, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="persona-badge persona-active-frame px-2.5 py-0.5 text-[10px]"
            >
              <span>
                <Zap className="h-3 w-3" />
                LEVEL UP! · {activeSection.toUpperCase()}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="font-mono-hud px-2 py-0.5 text-[10px] font-bold tracking-wider"
          style={{
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '1.5px solid var(--border-sharp)',
          }}
        >
          {levelLabel} · {Math.round(progress)}% XP
        </div>
      </div>
    </div>
  );
};
