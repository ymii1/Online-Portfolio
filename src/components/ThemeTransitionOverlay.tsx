import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PERSONA_ERAS, usePersonaTheme } from '../context/ThemeContext';

export const ThemeTransitionOverlay: React.FC = () => {
  const { transitionTarget, reducedMotion } = usePersonaTheme();
  const targetMeta = transitionTarget ? PERSONA_ERAS[transitionTarget] : null;

  return (
    <AnimatePresence>
      {targetMeta && (
        <motion.div
          key={targetMeta.id}
          data-theme={targetMeta.id}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.12 }}
        >
          {/* Reduced Motion: Simple 150ms Crossfade */}
          {reducedMotion ? (
            <div
              className="h-full w-full"
              style={{ background: 'var(--bg-base)' }}
            />
          ) : (
            <>
              {/* ─── TO P3: RADIAL CYAN CLOCK-HAND SWEEP + 3 GLASS SHARDS ─── */}
              {targetMeta.id === 'p3' && (
                <div className="relative flex h-full w-full items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0.9 }}
                    animate={{ scale: 2.2, opacity: [0.95, 1, 0] }}
                    transition={{ duration: 0.64, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute h-[120vmax] w-[120vmax] rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle, var(--accent-primary) 0%, var(--bg-base) 58%)',
                    }}
                  />
                  {/* Sweeping clock hand */}
                  <motion.div
                    initial={{ rotate: -90, opacity: 1 }}
                    animate={{ rotate: 270, opacity: [1, 1, 0] }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                    className="absolute h-[70vmax] w-1.5 origin-bottom"
                    style={{
                      bottom: '50%',
                      background: 'var(--accent-primary)',
                      boxShadow: '0 0 24px var(--accent-primary)',
                    }}
                  />
                  {/* 3 diagonal translucent glass shards */}
                  {[-18, 0, 18].map((offset, i) => (
                    <motion.div
                      key={offset}
                      initial={{ x: '-120%', skewX: -22 }}
                      animate={{ x: '130%', skewX: -22 }}
                      transition={{
                        duration: 0.58,
                        delay: i * 0.045,
                        ease: [0.65, 0, 0.35, 1],
                      }}
                      className="absolute -inset-y-12 w-[36%]"
                      style={{
                        left: `${20 + offset}%`,
                        background: 'var(--surface-panel)',
                        borderLeft: '2px solid var(--accent-primary)',
                        borderRight: '2px solid var(--text-primary)',
                        opacity: 0.85,
                      }}
                    />
                  ))}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: [0, 1, 1, 0], scale: [0.94, 1, 1.03] }}
                    transition={{ duration: 0.62 }}
                    className="relative z-10 border px-6 py-3 font-mono-hud text-2xl font-bold tracking-widest sm:text-4xl"
                    style={{
                      background: 'var(--bg-base)',
                      color: 'var(--accent-primary)',
                      borderColor: 'var(--accent-primary)',
                    }}
                  >
                    {targetMeta.splashText}
                  </motion.div>
                </div>
              )}

              {/* ─── TO P4: TV STATIC / RGB GLITCH BAND + CASCADING DIAGONAL STRIPES ─── */}
              {targetMeta.id === 'p4' && (
                <div className="relative flex h-full w-full items-center justify-center">
                  {/* Cascading black-and-yellow diagonal stripes */}
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      initial={{ x: i % 2 === 0 ? '-115%' : '115%', skewX: -18 }}
                      animate={{ x: i % 2 === 0 ? '115%' : '-115%', skewX: -18 }}
                      transition={{
                        duration: 0.62,
                        delay: i * 0.035,
                        ease: [0.65, 0, 0.35, 1],
                      }}
                      className="absolute left-0 h-[30%] w-[140%]"
                      style={{
                        top: `${i * 25}%`,
                        background: i % 2 === 0 ? 'var(--bg-base)' : 'var(--accent-primary)',
                        borderTop: '4px solid var(--accent-primary)',
                        borderBottom: '4px solid var(--accent-primary)',
                      }}
                    />
                  ))}
                  {/* Rapid horizontal TV static / RGB glitch band */}
                  <motion.div
                    initial={{ y: '-50vh', opacity: 0.9 }}
                    animate={{ y: '50vh', opacity: [0.95, 0.7, 0] }}
                    transition={{ duration: 0.56, ease: 'linear' }}
                    className="absolute inset-x-0 h-20"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--accent-primary) 0% 25%, var(--accent-secondary) 25% 50%, var(--bg-surface) 50% 75%, var(--bg-base) 75% 100%)',
                      borderTop: '4px solid var(--accent-primary)',
                      borderBottom: '4px solid var(--accent-primary)',
                    }}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: [0, 1, 1, 0], scale: [0.92, 1.02, 1.05] }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10 border-4 px-6 py-3 font-display text-3xl tracking-wider sm:text-5xl"
                    style={{
                      background: 'var(--bg-base)',
                      color: 'var(--text-primary)',
                      borderColor: 'var(--border-sharp)',
                      boxShadow: '6px 6px 0px var(--accent-primary)',
                    }}
                  >
                    {targetMeta.splashText}
                  </motion.div>
                </div>
              )}

              {/* ─── TO P5: HIGH-VELOCITY CRIMSON & BLACK JAGGED COMIC SLASH ─── */}
              {targetMeta.id === 'p5' && (
                <div className="relative flex h-full w-full items-center justify-center">
                  <motion.div
                    initial={{ x: '-125%', skewX: -20 }}
                    animate={{ x: '125%', skewX: -20 }}
                    transition={{ duration: 0.62, ease: [0.7, 0, 0.3, 1] }}
                    className="absolute -inset-y-10 -left-24 w-[145%]"
                    style={{
                      background: 'var(--accent-primary)',
                      clipPath: 'polygon(4% 0, 100% 6%, 96% 100%, 0 94%)',
                    }}
                  />
                  <motion.div
                    initial={{ x: '-135%', skewX: -20 }}
                    animate={{ x: '130%', skewX: -20 }}
                    transition={{ duration: 0.6, delay: 0.055, ease: [0.7, 0, 0.3, 1] }}
                    className="absolute -inset-y-10 -left-24 w-[92%]"
                    style={{
                      background: 'var(--bg-base)',
                      borderLeft: '6px solid var(--accent-secondary)',
                      borderRight: '6px solid var(--accent-secondary)',
                    }}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.88, rotate: -6 }}
                    animate={{ opacity: [0, 1, 1, 0], scale: [0.9, 1.06, 1.1], rotate: -4 }}
                    transition={{ duration: 0.6 }}
                    className="relative z-10 border-4 px-7 py-3 font-display text-4xl tracking-wider sm:text-7xl"
                    style={{
                      background: 'var(--bg-base)',
                      color: 'var(--text-primary)',
                      borderColor: 'var(--accent-secondary)',
                      boxShadow: '8px 8px 0px var(--accent-primary)',
                    }}
                  >
                    {targetMeta.splashText}
                  </motion.div>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
