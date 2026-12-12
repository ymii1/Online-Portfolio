import React, { useEffect, useRef, useState } from 'react';
import { usePersonaTheme } from '../context/ThemeContext';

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

export const Mini3DCube: React.FC<Mini3DCubeProps> = ({ onSecretSpin }) => {
  const { reducedMotion } = usePersonaTheme();
  const [rot, setRot] = useState<{ x: number; y: number }>({ x: -20, y: 28 });
  const [dragging, setDragging] = useState(false);
  const [hyperSpin, setHyperSpin] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const movedRef = useRef(false);
  const tapCountRef = useRef(0);

  // Subtle idle drift when not dragging
  useEffect(() => {
    if (reducedMotion || dragging) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) {
        const dt = Math.min(50, now - last);
        setRot((prev) => ({
          x: prev.x,
          y: prev.y + dt * 0.022,
        }));
      }
      last = now;
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [reducedMotion, dragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    movedRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rx: rot.x,
      ry: rot.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 4) movedRef.current = true;
    setRot({
      x: dragStartRef.current.rx - dy * 0.75,
      y: dragStartRef.current.ry + dx * 0.75,
    });
  };

  const handlePointerUp = () => {
    if (!movedRef.current) {
      tapCountRef.current += 1;
      if (tapCountRef.current === 5) {
        onSecretSpin?.();
        setHyperSpin(true);
        setRot((prev) => ({ x: prev.x - 180, y: prev.y + 540 }));
        window.setTimeout(() => setHyperSpin(false), 1200);
      } else {
        setRot((prev) => ({ x: prev.x - 24, y: prev.y + 90 }));
      }
    }
    setDragging(false);
    dragStartRef.current = null;
  };

  return (
    <div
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
            setRot((prev) => ({ x: prev.x - 24, y: prev.y + 90 }));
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
          style={{
            position: 'relative',
            width: '68px',
            height: '68px',
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rot.x.toFixed(1)}deg) rotateY(${rot.y.toFixed(1)}deg)`,
            transition: dragging
              ? 'none'
              : hyperSpin
                ? 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'transform 220ms ease-out',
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
};
