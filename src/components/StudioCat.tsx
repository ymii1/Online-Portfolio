import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

const CAT_LINES = [
  'Purr~ Need a custom website or backend built?',
  'Try dragging the 3D tech cube in the hero!',
  'Click any project card to see stack & details.',
  'Psst—try Persona Mode in the top bar for a surprise.',
  'Alcaeus ships clean PHP, Java, React & MySQL systems.',
];

export const StudioCat: React.FC = () => {
  const { isPersonaMode, isCleanDark, reducedMotion } = usePersonaTheme();
  const [hidden, setHidden] = useState(false);
  const [pupil, setPupil] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHappy, setIsHappy] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const catRef = useRef<HTMLButtonElement | null>(null);
  const happyTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  // Cursor eye-tracking
  useEffect(() => {
    if (isPersonaMode || hidden || reducedMotion) return;

    const onMouseMove = (e: MouseEvent) => {
      const el = catRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.42;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(2.6, Math.hypot(e.clientX - cx, e.clientY - cy) / 90);
      setPupil({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
      });
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [isPersonaMode, hidden, reducedMotion]);

  // Natural periodic blinking
  useEffect(() => {
    if (isPersonaMode || hidden || reducedMotion) return;
    const id = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 150);
    }, 4400);
    return () => window.clearInterval(id);
  }, [isPersonaMode, hidden, reducedMotion]);

  useEffect(() => {
    return () => {
      if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  if (isPersonaMode || hidden) return null;

  const handlePet = () => {
    const nextCount = petCount + 1;
    setPetCount(nextCount);
    setIsHappy(true);
    setBubbleText(CAT_LINES[(nextCount - 1) % CAT_LINES.length]);

    if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);

    happyTimerRef.current = window.setTimeout(() => setIsHappy(false), 1400);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), 3600);
  };

  return (
    <aside
      aria-label="Interactive Studio Cat Companion"
      data-testid="studio-cat"
      className="fixed bottom-4 right-4 z-[60] hidden flex-col items-end gap-2 lg:flex sm:bottom-6 sm:right-6"
    >
      {/* Speech Bubble */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="persona-panel max-w-[230px] px-3.5 py-2.5 text-xs leading-relaxed"
            style={{ color: 'var(--text-primary)' }}
          >
            <p className="font-medium">{bubbleText}</p>
            {petCount > 1 && (
              <span
                className="font-mono-hud mt-1 block text-[10px]"
                style={{ color: 'var(--accent-primary)' }}
              >
                Purrs: {petCount}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cat Widget Container */}
      <div className="group relative flex items-end">
        {/* Subtle dismiss button on hover */}
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide studio cat"
          title="Hide cat"
          className="absolute -left-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          style={{
            background: 'var(--bg-surface)',
            color: 'var(--text-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <X className="h-3 w-3" />
        </button>

        {/* Floating Hearts on Pet */}
        <AnimatePresence>
          {isHappy && !reducedMotion && (
            <motion.div
              key={petCount}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: [0, 1, 0], y: -26 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 font-mono-hud text-sm font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              ♥
            </motion.div>
          )}
        </AnimatePresence>

        <button
          ref={catRef}
          type="button"
          onClick={handlePet}
          aria-label="Pet the studio cat"
          title="Pet me!"
          className="persona-panel flex h-[74px] w-[74px] flex-col items-center justify-center p-1.5 transition-transform duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
          style={{
            background: 'var(--bg-surface)',
          }}
        >
          <svg width="58" height="58" viewBox="0 0 64 64" aria-hidden="true">
            {/* Gentle Swaying Tail */}
            <path
              d="M46 48 Q58 44 55 32"
              fill="none"
              stroke="var(--text-primary)"
              strokeWidth="4.5"
              strokeLinecap="round"
              className={!reducedMotion ? 'cat-tail-sway' : ''}
              style={{ transformOrigin: '46px 48px' }}
            />

            {/* Sitting Cat Body */}
            <ellipse cx="30" cy="46" rx="15" ry="12" fill="var(--text-primary)" />

            {/* Ears */}
            <polygon points="17,26 15,11 26,20" fill="var(--text-primary)" />
            <polygon points="43,26 45,11 34,20" fill="var(--text-primary)" />
            <polygon
              points="18.5,23 17.5,14.5 23.5,20"
              fill="var(--accent-primary)"
              opacity="0.55"
            />
            <polygon
              points="41.5,23 42.5,14.5 36.5,20"
              fill="var(--accent-primary)"
              opacity="0.55"
            />

            {/* Head */}
            <ellipse cx="30" cy="28" rx="15" ry="12.5" fill="var(--text-primary)" />

            {/* Eyes: Happy Squint (^ ^), Blinking (- -), or Cursor-Tracking */}
            {isHappy ? (
              <g
                stroke="var(--bg-surface)"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
              >
                <path d="M21 28 Q24 24 27 28" />
                <path d="M33 28 Q36 24 39 28" />
              </g>
            ) : isBlinking ? (
              <g stroke="var(--bg-surface)" strokeWidth="2" strokeLinecap="round">
                <line x1="21" y1="27.5" x2="27" y2="27.5" />
                <line x1="33" y1="27.5" x2="39" y2="27.5" />
              </g>
            ) : (
              <g>
                <circle cx="24" cy="27.5" r="3.8" fill="var(--bg-surface)" />
                <circle cx="36" cy="27.5" r="3.8" fill="var(--bg-surface)" />
                <circle
                  cx={24 + pupil.x}
                  cy={27.5 + pupil.y}
                  r="1.9"
                  fill={isCleanDark ? 'var(--accent-primary)' : 'var(--text-primary)'}
                />
                <circle
                  cx={36 + pupil.x}
                  cy={27.5 + pupil.y}
                  r="1.9"
                  fill={isCleanDark ? 'var(--accent-primary)' : 'var(--text-primary)'}
                />
              </g>
            )}

            {/* Tiny Nose & Whiskers */}
            <polygon points="28.6,31.5 31.4,31.5 30,33.2" fill="var(--accent-primary)" />
            <g stroke="var(--bg-surface)" strokeWidth="1" opacity="0.55">
              <line x1="12" y1="30" x2="18" y2="31" />
              <line x1="12" y1="33.5" x2="18" y2="33" />
              <line x1="48" y1="30" x2="42" y2="31" />
              <line x1="48" y1="33.5" x2="42" y2="33" />
            </g>

            {/* Teal Collar + Bell */}
            <path
              d="M20 38.5 Q30 42 40 38.5"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="30" cy="42" r="2.5" fill="var(--accent-primary)" />
          </svg>
        </button>
      </div>
    </aside>
  );
};
