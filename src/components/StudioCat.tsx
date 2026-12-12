import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

const CAT_LINES = [
  'Meow! Need a custom website or backend built?',
  'Try dragging the 3D tech cube in the hero!',
  'Click any project card to see stack & details.',
  'Psst—try Persona Mode in the top bar!',
  'Alcaeus ships clean PHP, Java, React & MySQL.',
];

type CatPose = 'walk1' | 'walk2' | 'sit' | 'sleep' | 'happy';

// Crisp 16x16 pixel-art sprites rendered with shape-rendering="crispEdges"
// Palette keys: B = body (text-primary), A = accent (accent-primary), E = eye/highlight (bg-surface)
const SPRITES: Record<CatPose, string[]> = {
  walk1: [
    '................',
    '................',
    '..........B..B..',
    '..........B..B..',
    '.........BBBBBB.',
    '.........BEBBBE.',
    '..B......BBBBAB.',
    '.B.......BBAAAB.',
    '.B..BBBBBBBBBB..',
    '..BBBBBBBBBBB...',
    '...BBBBBBBBBB...',
    '...BBBBBBBBBB...',
    '...BB......BB...',
    '..BB........BB..',
    '..EE........EE..',
    '................',
  ],
  walk2: [
    '................',
    '................',
    '..........B..B..',
    '..........B..B..',
    '.........BBBBBB.',
    '.........BEBBBE.',
    '.B.......BBBBAB.',
    '..B......BBAAAB.',
    '..B.BBBBBBBBBB..',
    '..BBBBBBBBBBB...',
    '...BBBBBBBBBB...',
    '...BBBBBBBBBB...',
    '....BB....BB....',
    '....BB....BB....',
    '....EE....EE....',
    '................',
  ],
  sit: [
    '................',
    '.....B....B.....',
    '.....BA..AB.....',
    '.....BBBBBB.....',
    '....BBBBBBBB....',
    '....BBEBBBBE....',
    '....BBBBABBB....',
    '.....BAAAAB.....',
    '....BBBBBBBB..B.',
    '....BBBBBBBB..B.',
    '...BBBBBBBBBB.B.',
    '...BBBBBBBBBBB..',
    '...BBBBBBBBBB...',
    '...BB..BB..BB...',
    '...EE..EE..EE...',
    '................',
  ],
  sleep: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '....B..B........',
    '...BBBBBB.......',
    '..BBBBBBBBBBB...',
    '..BBEBEBBBBBBB..',
    '..BBAAABBBBBBB..',
    '..BBBBBBBBBBBB..',
    '...BBBBBBBBBB...',
    '................',
    '................',
  ],
  happy: [
    '.......A.A......',
    '......AAAAA.....',
    '.......AAA......',
    '........A.......',
    '.....B....B.....',
    '.....BA..AB.....',
    '.....BBBBBB.....',
    '....BBBBBBBB....',
    '....BEBBBEBB....',
    '....BBBBABBB....',
    '.....BAAAAB.....',
    '....BBBBBBBB..B.',
    '...BBBBBBBBBBB..',
    '...BB..BB..BB...',
    '...EE..EE..EE...',
    '................',
  ],
};

const COLOR_MAP: Record<string, string> = {
  B: 'var(--text-primary)',
  A: 'var(--accent-primary)',
  E: 'var(--bg-surface)',
};

const PixelCatSprite: React.FC<{ pose: CatPose; facingLeft: boolean }> = ({
  pose,
  facingLeft,
}) => {
  const rows = SPRITES[pose];
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{
        imageRendering: 'pixelated',
        transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
        filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.18))',
      }}
    >
      {rows.map((row, y) =>
        row.split('').map((cell, x) => {
          const fill = COLOR_MAP[cell];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />;
        }),
      )}
    </svg>
  );
};

export const StudioCat: React.FC = () => {
  const { isPersonaMode, reducedMotion } = usePersonaTheme();
  const [hidden, setHidden] = useState(false);
  const [posX, setPosX] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.max(24, window.innerWidth - 130) : 240,
  );
  const [facingLeft, setFacingLeft] = useState<boolean>(true);
  const [pose, setPose] = useState<CatPose>('sit');
  const [petCount, setPetCount] = useState<number>(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const posXRef = useRef<number>(posX);
  const targetXRef = useRef<number>(posX);
  const stateRef = useRef<'walk' | 'sit' | 'sleep' | 'happy'>('sit');
  const stateUntilRef = useRef<number>(0);
  const lastFrameSwapRef = useRef<number>(0);
  const walkToggleRef = useRef<boolean>(false);
  const mouseTargetRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const happyTimerRef = useRef<number | null>(null);

  // Subtle curiosity when user moves mouse near bottom of screen
  useEffect(() => {
    if (isPersonaMode || hidden || reducedMotion) return;

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY > window.innerHeight * 0.65) {
        const clamped = Math.max(20, Math.min(window.innerWidth - 84, e.clientX - 28));
        mouseTargetRef.current = clamped;
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [isPersonaMode, hidden, reducedMotion]);

  // Autonomous roaming & animation loop
  useEffect(() => {
    if (isPersonaMode || hidden) return;
    if (reducedMotion) {
      setPose('sit');
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    stateRef.current = 'walk';
    targetXRef.current = Math.max(
      24,
      Math.min(window.innerWidth - 96, posXRef.current - 220),
    );
    stateUntilRef.current = lastTime + 5000;

    const pickNextAction = (now: number) => {
      const maxX = Math.max(40, window.innerWidth - 84);
      const roll = Math.random();

      if (roll < 0.65) {
        // Walk either toward recent mouse X or a random roaming spot
        const useMouse = mouseTargetRef.current !== null && Math.random() < 0.45;
        let nextTarget = useMouse
          ? mouseTargetRef.current!
          : 24 + Math.random() * (maxX - 24);
        mouseTargetRef.current = null;

        if (Math.abs(nextTarget - posXRef.current) < 80) {
          nextTarget = posXRef.current > maxX / 2 ? 40 + Math.random() * 180 : maxX - 40 - Math.random() * 180;
        }
        targetXRef.current = Math.max(20, Math.min(maxX, nextTarget));
        stateRef.current = 'walk';
        stateUntilRef.current = now + 7000;
      } else if (roll < 0.88) {
        stateRef.current = 'sit';
        setPose('sit');
        stateUntilRef.current = now + 2400 + Math.random() * 2400;
      } else {
        stateRef.current = 'sleep';
        setPose('sleep');
        stateUntilRef.current = now + 3200 + Math.random() * 2400;
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(50, now - lastTime) / 1000;
      lastTime = now;

      const maxX = Math.max(40, window.innerWidth - 84);
      if (posXRef.current > maxX) {
        posXRef.current = maxX;
        setPosX(maxX);
      }

      if (stateRef.current === 'walk') {
        const diff = targetXRef.current - posXRef.current;
        const speed = 72; // calm px/sec pixel trot
        if (Math.abs(diff) <= 4 || now > stateUntilRef.current) {
          stateRef.current = 'sit';
          setPose('sit');
          stateUntilRef.current = now + 2200 + Math.random() * 2200;
        } else {
          const dir = diff > 0 ? 1 : -1;
          setFacingLeft(dir < 0);
          posXRef.current = Math.max(20, Math.min(maxX, posXRef.current + dir * speed * dt));
          setPosX(posXRef.current);

          if (now - lastFrameSwapRef.current > 210) {
            lastFrameSwapRef.current = now;
            walkToggleRef.current = !walkToggleRef.current;
            setPose(walkToggleRef.current ? 'walk1' : 'walk2');
          }
        }
      } else if (stateRef.current !== 'happy' && now > stateUntilRef.current) {
        pickNextAction(now);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPersonaMode, hidden, reducedMotion]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
      if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
    };
  }, []);

  if (isPersonaMode || hidden) return null;

  const handlePet = () => {
    const nextCount = petCount + 1;
    setPetCount(nextCount);
    stateRef.current = 'happy';
    setPose('happy');
    setBubbleText(CAT_LINES[(nextCount - 1) % CAT_LINES.length]);

    if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);

    happyTimerRef.current = window.setTimeout(() => {
      stateRef.current = 'sit';
      setPose('sit');
      stateUntilRef.current = performance.now() + 1800;
    }, 1500);

    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), 3500);
  };

  // Keep speech bubble aligned inside viewport edges
  const nearRightEdge =
    typeof window !== 'undefined' && posX > window.innerWidth - 250;

  return (
    <aside
      aria-label="Roaming Pixel Cat Companion"
      data-testid="studio-cat"
      data-cat-pose={pose}
      className="pointer-events-none fixed bottom-2 left-0 z-[60]"
      style={{
        transform: `translate3d(${Math.round(posX)}px, 0, 0)`,
        willChange: 'transform',
      }}
    >
      {/* Speech Bubble */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            role="status"
            className={`persona-panel pointer-events-auto mb-1.5 w-52 px-3 py-2 text-xs leading-relaxed ${
              nearRightEdge ? '-translate-x-36' : ''
            }`}
            style={{ color: 'var(--text-primary)' }}
          >
            <p className="font-medium">{bubbleText}</p>
            {petCount > 1 && (
              <span
                className="font-mono-hud mt-0.5 block text-[10px]"
                style={{ color: 'var(--accent-primary)' }}
              >
                Purrs: {petCount}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sleeping Pixel Zzz Indicator */}
      {pose === 'sleep' && !reducedMotion && (
        <span
          aria-hidden="true"
          className="font-mono-hud absolute -top-3 right-1 text-[10px] font-bold animate-bounce"
          style={{ color: 'var(--accent-primary)' }}
        >
          zZ
        </span>
      )}

      {/* Clickable Pixel Cat + Hover Hide Button */}
      <div className="group pointer-events-auto relative inline-flex items-end">
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide pixel cat"
          title="Hide cat"
          className="absolute -right-1 -top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          style={{
            background: 'var(--bg-surface)',
            color: 'var(--text-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <X className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={handlePet}
          aria-label="Pet the roaming pixel cat"
          title="Pet me!"
          className="flex h-[58px] w-[58px] items-end justify-center bg-transparent p-0 transition-transform active:scale-95 cursor-pointer"
        >
          <PixelCatSprite pose={pose} facingLeft={facingLeft} />
        </button>
      </div>
    </aside>
  );
};
