import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

const CAT_NAME = 'Tutong (Shadow)';

const CAT_LINES = [
  "Meow! I'm Tutong (Shadow). Need a custom web app or backend built?",
  'Try dragging the 3D tech cube in the hero!',
  'Click any project card to inspect the stack & deliverables.',
  'Psst—try clicking "Alcaeus Lucero" 5 times...',
  'Rumour has it the Konami Code works here too.',
];

const DROP_LINES = [
  'Hey!! Careful with Tutong!',
  'Put Shadow down gently, human!',
  'Okay... flying was kinda fun.',
  'Shake me too hard and Tutong swats the cursor!',
];

const ATTACK_LINES = [
  'BAP! Tutong says personal space, cursor!',
  'HISS! Shadow strikes back!',
  '*swat swat* Stop poking Tutong!',
  'Spicy void mode engaged! Feed me fish!',
];

type CatPose = 'walk1' | 'walk2' | 'sit' | 'sleep' | 'happy' | 'carried' | 'attack';

// Faithful 22x20 pixel-art Void Cat inspired by the user's graph-paper drawing!
// All poses are authored facing RIGHT so `scaleX(-1)` (default facingLeft=true)
// mirrors them cleanly into the exact orientation of the graph-paper reference.
// K = void black coat (--cat-void)
// Y = signature pale-yellow ringed eyes & inner ear (--cat-eye)
// H = crisp curled-tail highlight (--cat-tail-hi)
// G = unlockable golden crown (--cat-gold)
// R = spicy red anger mark / hiss (--cat-angry)
const SPRITES: Record<CatPose, string[]> = {
  // Exact silhouette, big pointed ears with yellow inner triangle, huge separated
  // pale-yellow ringed oval eyes, and curled tail highlight from the reference drawing
  sit: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKYYKKKYYKK..',
    '.....KYYKKYKKYKYKKYKK.',
    '.......KKKYKKYKYKKYKK.',
    '........KKYKKYKYKKYKK.',
    '.........KKYYKKKYYKK..',
    '..........KKKKKKKKK...',
    '...KKKK..KKKKKKK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  walk1: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '......KKKK...KKKKK....',
    '.....KKKKKKKKKKKKKK...',
    '.....KYYYKKKKKKKKKKK..',
    '......KYYKKYYKKKYYKK..',
    '.......KKKYKKYKYKKYKK.',
    '..KK....KKYKKYKYKKYKK.',
    '.KK.....KKYKKYKYKKYKK.',
    '.K.......KKYYKKKYYKK..',
    '.KK......KKKKKKKKKK...',
    '..KKKKKKKKKKKKKKKK....',
    '...KKKKKKKKKKKKKKK....',
    '....KKKKKKKKKKKKK.....',
    '.....KKKKKKKKKKK......',
    '.....KKK.....KKK......',
    '....KKK.......KKK.....',
    '....KK.........KK.....',
    '......................',
  ],
  walk2: [
    '......................',
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '......KKKK...KKKKK....',
    '.....KKKKKKKKKKKKKK...',
    '.....KYYYKKKKKKKKKKK..',
    '.KK...KYYKKYYKKKYYKK..',
    'KK.....KKKYKKYKYKKYKK.',
    '.KK.....KKYKKYKYKKYKK.',
    '..K.....KKYKKYKYKKYKK.',
    '..KK.....KKYYKKKYYKK..',
    '...KKKKKKKKKKKKKKKK...',
    '...KKKKKKKKKKKKKKK....',
    '....KKKKKKKKKKKKK.....',
    '.....KKKKKKKKKKK......',
    '......KKK...KKK.......',
    '......KKK...KKK.......',
    '......KK.....KK.......',
    '......................',
  ],
  happy: [
    '......................',
    '...............KK.....',
    '..............KKKK....',
    '.....KKKKK...KKKKK....',
    '....KKKKKKKKKKKKKKK...',
    '....KYYYYKKKKKKKKKKK..',
    '.....KYYYKKKKKKKKKKK..',
    '.....KYYKKKYYKKKYYKKK.',
    '.......KKKYKKYKYKKYKK.',
    '........KKKKKKKKKKKKK.',
    '.........KKKKKKKKKKK..',
    '..........KKKKKKKKK...',
    '...KKKK..KKKKKKK......',
    '..KKKKKKKKKKKKKKK.....',
    '..KKKHHHKKKKKKKKK.....',
    '..KKKHHHHKKKKKKKK.....',
    '..KKKKHHKKKKKKKK......',
    '...KKKKKKKKKKKK.......',
    '....KKKKKKKKKK........',
    '......................',
  ],
  sleep: [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '...........KK....KK...',
    '........KKKKKK..KKKK..',
    '......KKKKKKKKKKKKKKK.',
    '....KKKKKKYKKYKYKKYKK.',
    '...KKKHHHKKYYKKKYYKKK.',
    '..KKKHHHHKKKKKKKKKKKK.',
    '..KKKKHHKKKKKKKKKKKKK.',
    '...KKKKKKKKKKKKKKKKK..',
    '....KKKKKKKKKKKKKKK...',
    '.....KKKKKKKKKKKKK....',
    '......................',
    '......................',
  ],
  carried: [
    '.....KK......KK.......',
    '....KKKK....KKKK......',
    '....KYYK...KKKKK......',
    '....KKKKKKKKKKKKK.....',
    '....KKKYYKKKYYKKK.....',
    '....KKYKKYKYKKYKK.....',
    '....KKYKKYKYKKYKK.....',
    '....KKYKKYKYKKYKK.....',
    '....KKKYYKKKYYKKK.....',
    '.....KKKKKKKKKKK......',
    '....KKKKKKKKKKKKK.....',
    '...KK.KKKKKKKKK.KK....',
    '......KKKKKKKKK.......',
    '......KKKKKKKKK.......',
    '...KK.KKKKKKKKK.......',
    '..KK..KKKKKKKKK.......',
    '...KK.KKK...KKK.......',
    '....KKKKK...KKK.......',
    '......KK.....KK.......',
    '......................',
  ],
  attack: [
    '.....R.R..............',
    '....RRRRR.............',
    '.....R.R..............',
    '....KK.......KK.......',
    '...KKKK.....KKKK......',
    '...KYYKKKKKKKKKKK.....',
    '...KKKKKKKKKKKKKK.....',
    '...KKYYKKKKKKYYKK.....',
    '...KKYRRYKKYRRYKK.....',
    '...KKKYYKKKKYYKKK.....',
    '....KKKKRRRRKKKK......',
    '....KKKKKKKKKKKK......',
    '..KK.KKKKKKKKKKKKKKHH.',
    '.KK..KKKKKKKKKKKKKKKK.',
    '.KKKKKKKKKKKKKKKKKK...',
    '...KKKKKKKKKKKKKK.....',
    '....KKKKKKKKKKKK......',
    '....KKK......KKK......',
    '...KKK........KKK.....',
    '......................',
  ],
};

// Golden pixel crown perched between the void cat's ears
const CROWN_PIXELS = [
  { x: 9, y: 0 },
  { x: 11, y: 0 },
  { x: 13, y: 0 },
  { x: 9, y: 1 },
  { x: 10, y: 1 },
  { x: 11, y: 1 },
  { x: 12, y: 1 },
  { x: 13, y: 1 },
];

const COLOR_MAP: Record<string, string> = {
  K: 'var(--cat-void)',
  Y: 'var(--cat-eye)',
  H: 'var(--cat-tail-hi)',
  G: 'var(--cat-gold)',
  R: 'var(--cat-angry)',
};

const PixelCatSprite: React.FC<{
  pose: CatPose;
  facingLeft: boolean;
  hasCrown: boolean;
  tiltDeg: number;
}> = ({ pose, facingLeft, hasCrown, tiltDeg }) => {
  const rows = SPRITES[pose];
  const crownOffsetX = pose === 'carried' || pose === 'attack' ? -2 : pose === 'sleep' ? 2 : 0;
  const crownOffsetY = pose === 'walk2' ? 1 : pose === 'sleep' ? 7 : pose === 'attack' ? 2 : 0;

  return (
    <svg
      width="88"
      height="80"
      viewBox="0 0 22 20"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{
        imageRendering: 'pixelated',
        transform: `${facingLeft ? 'scaleX(-1)' : 'scaleX(1)'} rotate(${tiltDeg.toFixed(1)}deg)`,
        transition: 'transform 90ms ease-out',
        filter: 'drop-shadow(0 2px 5px var(--cat-halo))',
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
  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? Math.max(24, window.innerWidth - 160) : 240,
    y: 0, // y = elevation above bottom floor (0 = standing on floor, positive = lifted up!)
  }));
  const [facingLeft, setFacingLeft] = useState<boolean>(true);
  const [pose, setPose] = useState<CatPose>('sit');
  const [tiltDeg, setTiltDeg] = useState<number>(0);
  const [petCount, setPetCount] = useState<number>(0);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [zoomies, setZoomies] = useState<boolean>(false);
  const [slashEffect, setSlashEffect] = useState<{ x: number; y: number; key: number } | null>(null);

  const posRef = useRef<{ x: number; y: number }>(pos);
  const velYRef = useRef<number>(0);
  const targetXRef = useRef<number>(pos.x);
  const stateRef = useRef<'walk' | 'sit' | 'sleep' | 'happy' | 'carried' | 'falling' | 'attack'>('sit');
  const stateUntilRef = useRef<number>(0);
  const lastFrameSwapRef = useRef<number>(0);
  const walkToggleRef = useRef<boolean>(false);
  const mouseRef = useRef<{ x: number; y: number }>({ x: -500, y: -500 });
  const zoomiesRef = useRef<boolean>(false);
  const annoyanceRef = useRef<number>(0);
  const lastTeaseRef = useRef<number>(0);
  const lastShakeRef = useRef<number>(0);
  const lastPetTimeRef = useRef<number>(0);
  const attackCooldownUntilRef = useRef<number>(0);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
    moved: boolean;
    lastX: number;
    dropIdx: number;
  } | null>(null);
  const dropCountRef = useRef<number>(0);
  const attackCountRef = useRef<number>(0);
  const bubbleTimerRef = useRef<number | null>(null);
  const happyTimerRef = useRef<number | null>(null);
  const zoomiesTimerRef = useRef<number | null>(null);
  const slashTimerRef = useRef<number | null>(null);

  const showBubble = (text: string, duration = 3500) => {
    setBubbleText(text);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), duration);
  };

  const triggerCursorAttack = (cursorX: number, cursorY: number) => {
    const now = performance.now();
    stateRef.current = 'attack';
    setPose('attack');
    setFacingLeft(cursorX < posRef.current.x + 42);
    annoyanceRef.current = 0;
    attackCooldownUntilRef.current = now + 4500;

    // Tiny playful hop toward the cursor
    velYRef.current = 190;
    const msg = ATTACK_LINES[attackCountRef.current % ATTACK_LINES.length];
    attackCountRef.current += 1;
    showBubble(msg, 3200);

    // Show crisp pixel claw slash near the cursor!
    setSlashEffect({
      x: Math.max(24, Math.min(window.innerWidth - 48, cursorX)),
      y: Math.max(24, Math.min(window.innerHeight - 48, cursorY)),
      key: Date.now(),
    });
    if (slashTimerRef.current !== null) window.clearTimeout(slashTimerRef.current);
    slashTimerRef.current = window.setTimeout(() => setSlashEffect(null), 520);

    stateUntilRef.current = now + 950;
  };

  // Trigger catnip zoomies from Secret Terminal (`cat`)
  useEffect(() => {
    if (zoomiesSignal === 0 || isPersonaMode || hidden) return;
    zoomiesRef.current = true;
    setZoomies(true);
    stateRef.current = 'walk';
    targetXRef.current = posRef.current.x > window.innerWidth / 2 ? 32 : window.innerWidth - 120;
    stateUntilRef.current = performance.now() + 5000;
    showBubble('CATNIP ZOOMIES ACTIVATED!!', 3800);

    if (zoomiesTimerRef.current !== null) window.clearTimeout(zoomiesTimerRef.current);
    zoomiesTimerRef.current = window.setTimeout(() => {
      zoomiesRef.current = false;
      setZoomies(false);
    }, 5200);
  }, [zoomiesSignal, isPersonaMode, hidden]);

  // Trigger Morgana secret
  useEffect(() => {
    if (morganaSignal === 0 || isPersonaMode || hidden) return;
    stateRef.current = 'sleep';
    setPose('sleep');
    stateUntilRef.current = performance.now() + 5500;
    showBubble('I am NOT a cat! ...Okay maybe a little. Go to sleep!', 4600);
  }, [morganaSignal, isPersonaMode, hidden]);

  // Track mouse position & detect persistent cursor teasing right on top of Tutong
  useEffect(() => {
    if (isPersonaMode || hidden || reducedMotion) return;

    const onMouseMove = (e: MouseEvent) => {
      const prev = mouseRef.current;
      const moveDist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      mouseRef.current = { x: e.clientX, y: e.clientY };

      if (
        stateRef.current === 'carried' ||
        stateRef.current === 'attack' ||
        stateRef.current === 'happy' ||
        stateRef.current === 'sleep'
      ) {
        return;
      }

      const now = performance.now();
      if (now < attackCooldownUntilRef.current) return;

      const catCenterX = posRef.current.x + 44;
      const catCenterY = window.innerHeight - posRef.current.y - 40;
      const dist = Math.hypot(e.clientX - catCenterX, e.clientY - catCenterY);

      // Only build annoyance when actively wiggling/poking right over him (throttled)
      if (dist < 72 && moveDist >= 10 && now - lastTeaseRef.current >= 160) {
        lastTeaseRef.current = now;
        annoyanceRef.current = Math.min(100, annoyanceRef.current + 5.5);
        if (annoyanceRef.current >= 96) {
          triggerCursorAttack(e.clientX, e.clientY);
        }
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [isPersonaMode, hidden, reducedMotion]);

  // Autonomous roaming, gravity drop, and annoyance cooldown loop
  useEffect(() => {
    if (isPersonaMode || hidden) return;
    if (reducedMotion) {
      setPose('sit');
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    // Start seated briefly so visitors see the iconic void-cat silhouette before he roams
    stateRef.current = 'sit';
    setPose('sit');
    stateUntilRef.current = lastTime + 1800;

    const pickNextAction = (now: number) => {
      const maxX = Math.max(40, window.innerWidth - 104);
      const roll = Math.random();

      if (zoomiesRef.current || roll < 0.65) {
        let nextTarget = 24 + Math.random() * (maxX - 24);
        // Occasionally trot curiously toward mouse X
        if (!zoomiesRef.current && mouseRef.current.y > window.innerHeight * 0.55 && Math.random() < 0.45) {
          nextTarget = Math.max(20, Math.min(maxX, mouseRef.current.x - 42));
        }
        if (Math.abs(nextTarget - posRef.current.x) < 95) {
          nextTarget =
            posRef.current.x > maxX / 2 ? 36 + Math.random() * 190 : maxX - 36 - Math.random() * 190;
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

      // Relaxed annoyance cooldown when left alone
      if (annoyanceRef.current > 0 && stateRef.current !== 'carried') {
        annoyanceRef.current = Math.max(0, annoyanceRef.current - dt * 15);
      }

      const maxX = Math.max(40, window.innerWidth - 104);
      if (posRef.current.x > maxX && stateRef.current !== 'carried') {
        posRef.current.x = maxX;
        setPos({ ...posRef.current });
      }

      // Gravity physics when falling from a carry or landing from an attack pounce
      if (posRef.current.y > 0 || velYRef.current > 0) {
        if (stateRef.current !== 'carried') {
          velYRef.current -= 980 * dt;
          posRef.current.y = Math.max(0, posRef.current.y + velYRef.current * dt);
          setPos({ ...posRef.current });

          if (posRef.current.y === 0) {
            velYRef.current = 0;
            if (stateRef.current === 'falling') {
              // Only swat on landing if Tutong was shaken hard while carried
              if (annoyanceRef.current >= 88) {
                triggerCursorAttack(mouseRef.current.x, mouseRef.current.y);
              } else {
                stateRef.current = 'sit';
                setPose('sit');
                stateUntilRef.current = now + 1800;
              }
            }
          }
        }
      }

      if (stateRef.current === 'attack') {
        if (now > stateUntilRef.current && posRef.current.y === 0) {
          stateRef.current = 'walk';
          targetXRef.current = posRef.current.x > maxX / 2 ? 40 : maxX - 40;
          stateUntilRef.current = now + 3500;
        }
      } else if (stateRef.current === 'walk') {
        const diff = targetXRef.current - posRef.current.x;
        const speed = zoomiesRef.current ? 215 : 76;
        const frameMs = zoomiesRef.current ? 110 : 200;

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
          posRef.current.x = Math.max(20, Math.min(maxX, posRef.current.x + dir * speed * dt));
          setPos({ ...posRef.current });

          if (now - lastFrameSwapRef.current > frameMs) {
            lastFrameSwapRef.current = now;
            walkToggleRef.current = !walkToggleRef.current;
            setPose(walkToggleRef.current ? 'walk1' : 'walk2');
          }
        }
      } else if (
        stateRef.current !== 'happy' &&
        stateRef.current !== 'carried' &&
        stateRef.current !== 'falling' &&
        now > stateUntilRef.current
      ) {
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
      if (slashTimerRef.current !== null) window.clearTimeout(slashTimerRef.current);
    };
  }, []);

  if (isPersonaMode || hidden) return null;

  const handlePet = () => {
    const now = performance.now();
    const isRapidSpam = now - lastPetTimeRef.current < 450;
    lastPetTimeRef.current = now;

    const nextCount = petCount + 1;
    setPetCount(nextCount);

    // Calm pets soothe Tutong; only rapid-fire spam poking makes him spicy
    if (isRapidSpam) {
      annoyanceRef.current = Math.min(100, annoyanceRef.current + 14);
    } else {
      annoyanceRef.current = Math.max(0, annoyanceRef.current - 12);
    }

    if (
      nextCount !== 7 &&
      annoyanceRef.current >= 96 &&
      now >= attackCooldownUntilRef.current &&
      !reducedMotion
    ) {
      triggerCursorAttack(mouseRef.current.x, mouseRef.current.y);
      return;
    }

    stateRef.current = 'happy';
    setPose('happy');

    if (nextCount === 7) {
      annoyanceRef.current = 0;
      onSecretPetMilestone?.();
      zoomiesRef.current = true;
      setZoomies(true);
      showBubble('TUTONG MAX RANK! Golden Crown unlocked for Shadow!', 4500);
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
      if (stateRef.current === 'happy') {
        stateRef.current = zoomiesRef.current ? 'walk' : 'sit';
        setPose(zoomiesRef.current ? 'walk1' : 'sit');
        stateUntilRef.current = performance.now() + 1800;
      }
    }, 1450);
  };

  // Drag / Carry by the scruff using reliable window-level pointer tracking
  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: posRef.current.x,
      startY: posRef.current.y,
      moved: false,
      lastX: e.clientX,
      dropIdx: dropCountRef.current,
    };

    const onWindowMove = (ev: PointerEvent) => {
      mouseRef.current = { x: ev.clientX, y: ev.clientY };
      const drag = dragStartRef.current;
      if (!drag) return;

      const dx = ev.clientX - drag.clientX;
      const dy = ev.clientY - drag.clientY;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        stateRef.current = 'carried';
        setPose('carried');
        velYRef.current = 0;
        annoyanceRef.current = Math.min(100, annoyanceRef.current + 12);
        showBubble('Mrrrow?! Put me down!', 1600);
      }

      if (drag.moved) {
        const vx = ev.clientX - drag.lastX;
        drag.lastX = ev.clientX;
        if (!reducedMotion) {
          setTiltDeg(Math.max(-18, Math.min(18, vx * 1.4)));
        }
        const now = performance.now();
        if (Math.abs(vx) > 22 && now - lastShakeRef.current >= 85) {
          lastShakeRef.current = now;
          annoyanceRef.current = Math.min(100, annoyanceRef.current + 12);
        }

        const maxX = Math.max(40, window.innerWidth - 96);
        const maxY = Math.max(60, window.innerHeight - 100);
        posRef.current = {
          x: Math.max(12, Math.min(maxX, drag.startX + dx)),
          y: Math.max(0, Math.min(maxY, drag.startY - dy)),
        };
        setPos({ ...posRef.current });
      }
    };

    const onWindowUp = () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);

      const drag = dragStartRef.current;
      dragStartRef.current = null;
      setTiltDeg(0);

      if (!drag) return;

      if (!drag.moved) {
        handlePet();
        return;
      }

      dropCountRef.current += 1;
      showBubble(DROP_LINES[(dropCountRef.current - 1) % DROP_LINES.length], 2800);

      if (posRef.current.y > 4 && !reducedMotion) {
        stateRef.current = 'falling';
        velYRef.current = 0;
      } else {
        posRef.current.y = 0;
        setPos({ ...posRef.current });
        if (annoyanceRef.current >= 65 && !reducedMotion) {
          triggerCursorAttack(mouseRef.current.x, mouseRef.current.y);
        } else {
          stateRef.current = 'sit';
          setPose('sit');
          stateUntilRef.current = performance.now() + 1800;
        }
      }
    };

    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
  };

  const nearRightEdge = typeof window !== 'undefined' && pos.x > window.innerWidth - 270;

  return (
    <>
      {/* Playful Pixel Claw Slash Effect at Cursor when Cat Attacks */}
      <AnimatePresence>
        {slashEffect && !reducedMotion && (
          <motion.div
            key={slashEffect.key}
            aria-hidden="true"
            data-testid="cat-claw-slash"
            initial={{ opacity: 0, scale: 0.6, rotate: -25 }}
            animate={{ opacity: [0, 1, 0], scale: [0.7, 1.15, 1.3], rotate: -10 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none fixed z-[140]"
            style={{
              left: slashEffect.x - 24,
              top: slashEffect.y - 24,
            }}
          >
            <svg width="48" height="48" viewBox="0 0 16 16" shapeRendering="crispEdges">
              <rect x="2" y="2" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="4" y="4" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="6" y="6" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="8" y="8" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="6" y="1" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="8" y="3" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="10" y="5" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="12" y="7" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="1" y="6" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="3" y="8" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="5" y="10" width="2" height="2" fill="var(--cat-angry)" />
              <rect x="7" y="12" width="2" height="2" fill="var(--cat-angry)" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <aside
        aria-label={`${CAT_NAME} — Roaming Pixel Cat Companion`}
        data-testid="studio-cat"
        data-cat-name={CAT_NAME}
        data-cat-pose={pose}
        data-cat-crown={crownUnlocked || petCount >= 7 ? 'true' : 'false'}
        className="pointer-events-none fixed bottom-2 left-0 z-[60]"
        style={{
          transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(-pos.y)}px, 0)`,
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
              className={`persona-panel pointer-events-auto mb-1 w-60 px-3 py-2 text-xs leading-relaxed ${
                nearRightEdge ? '-translate-x-36' : ''
              }`}
              style={{ color: 'var(--text-primary)' }}
            >
              <span
                className="font-mono-hud mb-0.5 block text-[10px] font-semibold tracking-wider uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                Tutong · Shadow
              </span>
              <p className="font-medium">{bubbleText}</p>
              {petCount > 1 && pose !== 'attack' && pose !== 'carried' && (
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

        {/* Mood FX */}
        {pose === 'happy' && !reducedMotion && (
          <span
            aria-hidden="true"
            className="font-mono-hud absolute -top-4 left-8 text-sm font-bold animate-bounce"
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

        {/* Draggable / Pettable Pixel Cat */}
        <div className="group pointer-events-auto relative inline-flex items-end">
          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label={`Hide ${CAT_NAME}`}
            title={`Hide ${CAT_NAME}`}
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
            onPointerDown={handlePointerDown}
            aria-label={`Pet or drag ${CAT_NAME}, the roaming pixel cat`}
            title={`${CAT_NAME} — Click to pet · Drag to carry!`}
            className={`flex h-[76px] w-[86px] touch-none items-end justify-center bg-transparent p-0 select-none ${
              pose === 'carried' ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <PixelCatSprite
              pose={pose}
              facingLeft={facingLeft}
              hasCrown={crownUnlocked || petCount >= 7}
              tiltDeg={tiltDeg}
            />
          </button>
        </div>
      </aside>
    </>
  );
};
