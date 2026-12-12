import React, { useEffect, useRef } from 'react';
import { usePersonaTheme } from '../context/ThemeContext';
import { emitCatWorldEvent } from '../utils/catEvents';

const FACES = [
  { label: 'PHP', transform: 'rotateY(0deg) translateZ(34px)' },
  { label: 'JS', transform: 'rotateY(90deg) translateZ(34px)' },
  { label: 'JAVA', transform: 'rotateY(180deg) translateZ(34px)' },
  { label: 'SQL', transform: 'rotateY(-90deg) translateZ(34px)' },
  { label: 'REACT', transform: 'rotateX(90deg) translateZ(34px)' },
  { label: 'UI', transform: 'rotateX(-90deg) translateZ(34px)' },
];

interface Mini3DCubeProps {
  onSecretSpin?: () => void;
}

export const Mini3DCube: React.FC<Mini3DCubeProps> = React.memo(({ onSecretSpin }) => {
  const { reducedMotion, audio } = usePersonaTheme();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const cubeRef = useRef<HTMLDivElement | null>(null);
  const rotRef = useRef<{ x: number; y: number }>({ x: -20, y: 28 });
  const draggingRef = useRef(false);
  const visibleRef = useRef(true);
  const dragStartRef = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const movedRef = useRef(false);
  const tapCountRef = useRef(0);
  const transitionTimerRef = useRef<number | null>(null);

  const applyTransform = (transition?: string) => {
    const el = cubeRef.current;
    if (!el) return;
    if (transition !== undefined) {
      el.style.transition = transition;
    }
    el.style.transform = `rotateX(${rotRef.current.x.toFixed(1)}deg) rotateY(${rotRef.current.y.toFixed(1)}deg)`;
  };

  // Pause idle RAF automatically when the hero cube scrolls off-screen
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Direct DOM 60fps idle drift — ZERO React re-renders!
  useEffect(() => {
    applyTransform('none');
    if (reducedMotion) return;

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!document.hidden && visibleRef.current && !draggingRef.current) {
        const dt = Math.min(50, now - last);
        rotRef.current.y += dt * 0.022;
        if (cubeRef.current && cubeRef.current.style.transition === 'none') {
          cubeRef.current.style.transform = `rotateX(${rotRef.current.x.toFixed(1)}deg) rotateY(${rotRef.current.y.toFixed(1)}deg)`;
        }
      }
      last = now;
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    };
  }, [reducedMotion]);

  const animateSpin = (dx: number, dy: number, durationMs: number, easing: string) => {
    rotRef.current = { x: rotRef.current.x + dx, y: rotRef.current.y + dy };
    applyTransform(`transform ${durationMs}ms ${easing}`);
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      if (cubeRef.current) cubeRef.current.style.transition = 'none';
    }, durationMs + 30);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    movedRef.current = false;
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    applyTransform('none');
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rx: rotRef.current.x,
      ry: rotRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 4) movedRef.current = true;
    rotRef.current = {
      x: dragStartRef.current.rx - dy * 0.75,
      y: dragStartRef.current.ry + dx * 0.75,
    };
    applyTransform('none');
  };

  const handlePointerUp = () => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    const cubeX = rect ? rect.left + rect.width / 2 : undefined;
    draggingRef.current = false;
    dragStartRef.current = null;
    if (!movedRef.current) {
      tapCountRef.current += 1;
      if (tapCountRef.current === 5) {
        onSecretSpin?.();
        audio.playLevelUp();
        animateSpin(-180, 540, 950, 'cubic-bezier(0.22, 1, 0.36, 1)');
        emitCatWorldEvent({ type: 'cube-spin', hyper: true, x: cubeX });
      } else {
        audio.playTick();
        animateSpin(-24, 90, 260, 'ease-out');
        emitCatWorldEvent({ type: 'cube-spin', hyper: false, x: cubeX });
      }
    } else {
      emitCatWorldEvent({ type: 'cube-spin', hyper: false, x: cubeX });
    }
  };

  return (
    <div
      ref={wrapperRef}
      data-testid="mini-3d-cube"
      className="flex shrink-0 flex-col items-center gap-2 select-none"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label="Interactive 3D Tech Stack Cube. Drag or press Enter to spin."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            animateSpin(-24, 90, 260, 'ease-out');
          }
        }}
        className="flex h-[102px] w-[102px] items-center justify-center rounded-xl border touch-none cursor-grab active:cursor-grabbing"
        style={{
          perspective: '420px',
          background: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
        title="Drag or click to spin 3D cube"
      >
        <div
          ref={cubeRef}
          style={{
            position: 'relative',
            width: '68px',
            height: '68px',
            transformStyle: 'preserve-3d',
            transform: 'rotateX(-20deg) rotateY(28deg)',
            willChange: 'transform',
          }}
        >
          {FACES.map((face) => (
            <div
              key={face.label}
              className="font-mono-hud absolute inset-0 flex items-center justify-center text-xs font-bold tracking-wider"
              style={{
                transform: face.transform,
                background: 'color-mix(in srgb, var(--bg-surface) 90%, var(--accent-primary) 10%)',
                color: 'var(--accent-primary)',
                border: '1.5px solid color-mix(in srgb, var(--accent-primary) 55%, var(--border-subtle))',
                boxShadow: 'inset 0 0 12px color-mix(in srgb, var(--accent-primary) 10%, transparent)',
              }}
            >
              {face.label}
            </div>
          ))}
        </div>
      </div>
      <span
        className="font-mono-hud text-[10px] font-medium"
        style={{ color: 'var(--text-muted)' }}
      >
        Drag 3D Cube
      </span>
    </div>
  );
});
