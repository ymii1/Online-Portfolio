import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PERSONA_ERAS, usePersonaTheme } from '../context/ThemeContext';

export const ThemeTransitionOverlay: React.FC = () => {
  const { transitionTarget, reducedMotion } = usePersonaTheme();

  if (reducedMotion) return null;

  const targetMeta = transitionTarget ? PERSONA_ERAS[transitionTarget] : null;

  return (
    <AnimatePresence>
      {targetMeta && (
        <motion.div
          key={targetMeta.id}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
        >
          {/* Primary diagonal slash */}
          <motion.div
            initial={{ x: '-120%', skewX: -18 }}
            animate={{ x: '120%', skewX: -18 }}
            transition={{ duration: 0.46, ease: [0.65, 0, 0.35, 1] }}
            className="absolute -inset-y-8 -left-24 w-[135%]"
            style={{ background: targetMeta.wipePrimary }}
          />
          {/* Trailing high-contrast slash */}
          <motion.div
            initial={{ x: '-135%', skewX: -18 }}
            animate={{ x: '130%', skewX: -18 }}
            transition={{ duration: 0.46, delay: 0.05, ease: [0.65, 0, 0.35, 1] }}
            className="absolute -inset-y-8 -left-24 w-[85%]"
            style={{ background: targetMeta.wipeSecondary }}
          />
          {/* Flash era title */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: [0, 1, 0], scale: [0.92, 1.04, 1.08] }}
            transition={{ duration: 0.44 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span
              className="font-display text-5xl sm:text-7xl tracking-widest uppercase"
              style={{
                color: targetMeta.id === 'p4' ? '#FFE600' : '#FFFFFF',
                textShadow: '4px 4px 0px #000000',
              }}
            >
              {targetMeta.shortLabel} // {targetMeta.eraName}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
