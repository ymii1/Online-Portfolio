import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

const CAT_LINES = [
  'Meow! Need a custom website or backend built?',
  'Try dragging the 3D tech cube in the hero!',
  'Click any project card to see stack & details.',
  'Psst—try clicking "Alcaeus Lucero" 5 times...',
  'Rumour has it the Konami Code works here too.',
];

type CatPose = 'walk1' | 'walk2' | 'sit' | 'sleep' | 'happy';

// Well-defined 24x20 pixel-art Tuxedo / Cream Cat sprites with crisp dark outline!
// Palette:
// O = outline (--cat-outline)
// F = fur body (--cat-fur)
// W = white belly/muzzle/socks/eye-shine (--cat-white)
// P = pink inner ears/nose/blush (--cat-pink)
// A = teal collar & eyes (--accent-primary)
// G = golden bell / unlockable pixel crown (--cat-gold)
const SPRITES: Record<CatPose, string[]> = {
  walk1: [
    '........................',
    '.............OO....OO...',
    '............OFOO..OOFO..',
    '............OFPOOOOPFO..',
    '...........OFFFFFFFFFFO.',
    '...........OFFOFFFFOFFO.',
    '..OO.......OFWOFFFFOWFO.',
    '.OFFO......OFPFFPPFFPFO.',
    '.OFO.......OFFFWWWWFFFO.',
    '..OFO.OOOOOOFFAAAAAFFO..',
    '...OFOFFFFFFFWWGWWFO....',
    '...OFFFFFFFFFWWWWFFO....',
    '...OFFFFFFFFFWWWWFFO....',
    '....OFFFFFFFFFFFFFO.....',
    '....OFFOO.....OOFFO.....',
    '...OFFO.........OFFO....',
    '...OWWO.........OWWO....',
    '....OO...........OO.....',
    '........................',
    '........................',
  ],
  walk2: [
    '........................',
    '........................',
    '.............OO....OO...',
    '............OFOO..OOFO..',
    '............OFPOOOOPFO..',
    '.OO........OFFFFFFFFFFO.',
    'OFFO.......OFFOFFFFOFFO.',
    '.OFO.......OFWOFFFFOWFO.',
    '..OFO......OFPFFPPFFPFO.',
    '...OFOOOOOOOFFFWWWWFFFO.',
    '...OFFFFFFFFFAAAGAFFO...',
    '...OFFFFFFFFFWWWWFFO....',
    '...OFFFFFFFFFWWWWFFO....',
    '....OFFFFFFFFFFFFFO.....',
    '.....OFFO.....OFFO......',
    '.....OFFO.....OFFO......',
    '.....OWWO.....OWWO......',
    '......OO.......OO.......',
    '........................',
    '........................',
  ],
  sit: [
    '........................',
    '.......OO......OO.......',
    '......OFOO....OOFO......',
    '......OFPOOOOOOPFO......',
    '.....OFFFFFFFFFFFFO.....',
    '.....OFFFOFFFFOFFFO.....',
    '.....OFFWOFFFFOWFFO.....',
    '.....OFPFFFPPFFFPFO.....',
    '......OFFFWWWWFFFO......',
    '.......OOAAAGAOO....OO..',
    '......OFFWWWWWWFO..OFFO.',
    '.....OFFFWWWWWWFFO..OFO.',
    '.....OFFFWWWWWWFFO.OFO..',
    '.....OFFFWWWWWWFFOOFO...',
    '.....OFFFWWWWWWFFFFO....',
    '......OFFWWWWWWFFFO.....',
    '......OWWOOWWOOOWWO.....',
    '.......OO..OO...OO......',
    '........................',
    '........................',
  ],
  sleep: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '.....OO....OO...........',
    '....OFOO..OOFO..........',
    '....OFPOOOOPFOOOOO......',
    '...OFFFFFFFFFFFFFFOO....',
    '..OFFFFOFFFFOFFFFFFFO...',
    '..OFPFFFFPPFFFFWWWWFFO..',
    '..OFFFFWWAAAWWWFFFFFO...',
    '...OFFFFFFFFFFFFFFFO....',
    '....OOOOOOOOOOOOOOO.....',
    '........................',
    '........................',
    '........................',
  ],
  happy: [
    '........................',
    '.......OO......OO.......',
    '......OFOO....OOFO......',
    '......OFPOOOOOOPFO......',
    '.....OFFFFFFFFFFFFO.....',
    '.....OFFOFOFFOFOFFO.....',
    '.....OFOFFOFFOFFOFO.....',
    '.....OFPFFFPPFFFPFO.....',
    '......OFFFWWWWFFFO......',
    '.......OOAAAGAOO....OO..',
    '......OFFWWWWWWFO..OFFO.',
    '.....OFFFWWWWWWFFO..OFO.',
    '.....OFFFWWWWWWFFO.OFO..',
    '.....OFFFWWWWWWFFOOFO...',
    '.....OFFFWWWWWWFFFFO....',
    '......OFFWWWWWWFFFO.....',
    '......OWWOOWWOOOWWO.....',
    '.......OO..OO...OO......',
    '........................',
    '........................',
  ],
};

// Tiny unlockable golden pixel crown drawn above the cat's ears!
const CROWN_PIXELS = [
  { x: 9, y: 0 },
  { x: 11, y: 0 },
  { x: 12, y: 0 },
  { x: 14, y: 0 },
  { x: 9, y: 1 },
  { x: 10, y: 1 },
  { x: 11, y: 1 },
  { x: 12, y: 1 },
  { x: 13, y: 1 },
  { x: 14, y: 1 },
];

const COLOR_MAP: Record<string, string> = {
  O: 'var(--cat-outline)',
  F: 'var(--cat-fur)',
  W: 'var(--cat-white)',
  P: 'var(--cat-pink)',
  A: 'var(--accent-primary)',
  G: 'var(--cat-gold)',
};

const PixelCatSprite: React.FC<{
  pose: CatPose;
  facingLeft: boolean;
  hasCrown: boolean;
}> = ({ pose, facingLeft, hasCrown }) => {
  const rows = SPRITES[pose];
  const crownOffsetX = pose === 'walk1' || pose === 'walk2' ? 4 : 0;
  const crownOffsetY = pose === 'sleep' ? 7 : 0;

  return (
    <svg
      width="72"
      height="60"
      viewBox="0 0 24 20"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{
        imageRendering: 'pixelated',
        transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
        filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.18))',
      }}
    >
      {rows.map((row, y) =>
        row.split('').map((cell, x) => {
          const fill = COLOR_MAP[cell];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />;
        }),
      )}
      {hasCrown &&
        CROWN_PIXELS.map((pt, idx) => (
          <rect
            key={`crown-${idx}`}
            x={pt.x + crownOffsetX}
            y={pt.y + crownOffsetY}
            width="1"
            height="1"
            fill="var(--cat-gold)"
          />
        ))}
    </svg>
  );
};

interface StudioCatProps {
  crownUnlocked?: boolean;
  zoomiesSignal?: number;
  morganaSignal?: number;
  onSecretPetMilestone?: () => void;
}

export const StudioCat: React.FC<StudioCatProps> = ({
  crownUnlocked = false,
  zoomiesSignal = 0,
  morganaSignal = 0,
  onSecretPetMilestone,
}) => {
  const { isPersonaMode, reducedMotion } = usePersonaTheme();
  const [hidden, setHidden] = useState(false);
  const [posX, setPosX] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.max(24, window.innerWidth - 150) : 240,
  );
  const [facingLeft, setFacingLeft] = useState<boolean>(true);
  const [pose, setPose] = useState<CatPose>('sit');
  const [petCount, setPetCount] = useState<number>(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [zoomies, setZoomies] = useState<boolean>(false);

  const posXRef = useRef<number>(posX);
  const targetXRef = useRef<number>(posX);
  const stateRef = useRef<'walk' | 'sit' | 'sleep' | 'happy'>('sit');
  const stateUntilRef = useRef<number>(0);
  const lastFrameSwapRef = useRef<number>(0);
  const walkToggleRef = useRef<boolean>(false);
  const mouseTargetRef = useRef<number | null>(null);
  const zoomiesRef = useRef<boolean>(false);
  const bubbleTimerRef = useRef<number | null>(null);
  const happyTimerRef = useRef<number | null>(null);
  const zoomiesTimerRef = useRef<number | null>(null);

  const showBubble = (text: string, duration = 3600) => {
    setBubbleText(text);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), duration);
  };

  // Trigger catnip zoomies from Secret Dev Terminal (`cat`) or 7 pets!
  useEffect(() => {
    if (zoomiesSignal === 0 || isPersonaMode || hidden) return;
    zoomiesRef.current = true;
    setZoomies(true);
    stateRef.current = 'walk';
    targetXRef.current = posXRef.current > window.innerWidth / 2 ? 32 : window.innerWidth - 110;
    stateUntilRef.current = performance.now() + 5000;
    showBubble('CATNIP ZOOMIES ACTIVATED!!', 4000);

    if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
    zoomiesTimerRef.current = window.setTimeout(() => {
      zoomiesRef.current = false;
      setZoomies(false);
    }, 5200);
  }, [zoomiesSignal, isPersonaMode, hidden]);

  // Trigger Morgana secret Easter Egg when user types "morgana"
  useEffect(() => {
    if (morganaSignal === 0 || isPersonaMode || hidden) return;
    stateRef.current = 'sleep';
    setPose('sleep');
    stateUntilRef.current = performance.now() + 5500;
    showBubble('I am NOT a cat! ...Okay maybe a little. Go to sleep!', 4800);
  }, [morganaSignal, isPersonaMode, hidden]);

  // Subtle curiosity when mouse moves near bottom of viewport
  useEffect(() => {
    if (isPersonaMode || hidden || reducedMotion) return;
    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY > window.innerHeight * 0.68) {
        const clamped = Math.max(20, Math.min(window.innerWidth - 96, e.clientX - 36));
        mouseTargetRef.current = clamped;
      }
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [isPersonaMode, hidden, reducedMotion]);

  // Autonomous roaming & sprite frame animation loop
  useEffect(() => {
    if (isPersonaMode || hidden) return;
    if (reducedMotion) {
      setPose('sit');
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    stateRef.current = 'walk';
    targetXRef.current = Math.max(24, Math.min(window.innerWidth - 104, posXRef.current - 220));
    stateUntilRef.current = lastTime + 5000;

    const pickNextAction = (now: number) => {
      const maxX = Math.max(40, window.innerWidth - 96);
      const roll = Math.random();

      if (zoomiesRef.current || roll < 0.66) {
        const useMouse = !zoomiesRef.current && mouseTargetRef.current !== null && Math.random() < 0.45;
        let nextTarget = useMouse
          ? mouseTargetRef.current!
          : 24 + Math.random() * (maxX - 24);
        mouseTargetRef.current = null;

        if (Math.abs(nextTarget - posXRef.current) < 90) {
          nextTarget =
            posXRef.current > maxX / 2 ? 36 + Math.random() * 180 : maxX - 36 - Math.random() * 180;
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

      const maxX = Math.max(40, window.innerWidth - 96);
      if (posXRef.current > maxX) {
        posXRef.current = maxX;
        setPosX(maxX);
      }

      if (stateRef.current === 'walk') {
        const diff = targetXRef.current - posXRef.current;
        const speed = zoomiesRef.current ? 210 : 74;
        const frameMs = zoomiesRef.current ? 110 : 210;

        if (Math.abs(diff) <= 5 || now > stateUntilRef.current) {
          if (zoomiesRef.current) {
            pickNextAction(now);
          } else {
            stateRef.current = 'sit';
            setPose('sit');
            stateUntilRef.current = now + 2200 + Math.random() * 2200;
          }
        } else {
          const dir = diff > 0 ? 1 : -1;
          setFacingLeft(dir < 0);
          posXRef.current = Math.max(20, Math.min(maxX, posXRef.current + dir * speed * dt));
          setPosX(posXRef.current);

          if (now - lastFrameSwapRef.current > frameMs) {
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
      if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
    };
  }, []);

  if (isPersonaMode || hidden) return null;

  const handlePet = () => {
    const nextCount = petCount + 1;
    setPetCount(nextCount);
    stateRef.current = 'happy';
    setPose('happy');

    if (nextCount === 7) {
      onSecretPetMilestone?.();
      zoomiesRef.current = true;
      setZoomies(true);
      showBubble('FELINE CONFIDANT MAX RANK! Golden Crown unlocked!', 4500);
      if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
      zoomiesTimerRef.current = window.setTimeout(() => {
        zoomiesRef.current = false;
        setZoomies(false);
      }, 5000);
    } else {
      showBubble(CAT_LINES[(nextCount - 1) % CAT_LINES.length]);
    }

    if (happyTimerRef.current !== null) window.clearTimeout(happyTimerRef.current);
    happyTimerRef.current = window.setTimeout(() => {
      stateRef.current = zoomiesRef.current ? 'walk' : 'sit';
      setPose(zoomiesRef.current ? 'walk1' : 'sit');
      stateUntilRef.current = performance.now() + 1800;
    }, 1450);
  };

  const nearRightEdge = typeof window !== 'undefined' && posX > window.innerWidth - 260;

  return (
    <aside
      aria-label="Roaming Pixel Cat Companion"
      data-testid="studio-cat"
      data-cat-pose={pose}
      data-cat-crown={crownUnlocked || petCount >= 7 ? 'true' : 'false'}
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
            className={`persona-panel pointer-events-auto mb-1 w-56 px-3 py-2 text-xs leading-relaxed ${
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
                Purrs: {petCount} {petCount >= 7 ? '· MAX RANK' : ''}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Happy Pixel Heart or Sleep zZ */}
      {pose === 'happy' && !reducedMotion && (
        <span
          aria-hidden="true"
          className="font-mono-hud absolute -top-4 left-7 text-sm font-bold animate-bounce"
          style={{ color: 'var(--cat-pink)' }}
        >
          ♥
        </span>
      )}
      {pose === 'sleep' && !reducedMotion && (
        <span
          aria-hidden="true"
          className="font-mono-hud absolute -top-2 right-2 text-[11px] font-bold animate-bounce"
          style={{ color: 'var(--accent-primary)' }}
        >
          zZ
        </span>
      )}
      {zoomies && !reducedMotion && (
        <span
          aria-hidden="true"
          className="font-mono-hud absolute -top-3 left-1 text-[10px] font-bold"
          style={{ color: 'var(--cat-gold)' }}
        >
          ✦✦
        </span>
      )}

      {/* Clickable Pixel Cat + Hover Hide Button */}
      <div className="group pointer-events-auto relative inline-flex items-end">
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide pixel cat"
          title="Hide cat"
          className="absolute -right-1 top-0 z-10 flex h-5 w-5 items-center justify-center rounded-full border opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 cursor-pointer"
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
          className="flex h-[62px] w-[74px] items-end justify-center bg-transparent p-0 transition-transform active:scale-95 cursor-pointer"
        >
          <PixelCatSprite
            pose={pose}
            facingLeft={facingLeft}
            hasCrown={crownUnlocked || petCount >= 7}
          />
        </button>
      </div>
    </aside>
  );
};
