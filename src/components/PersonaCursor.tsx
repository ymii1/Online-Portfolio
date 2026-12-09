import React, { useEffect, useRef, useState } from 'react';
import { usePersonaTheme } from '../context/ThemeContext';

interface TrailParticle {
  id: number;
  x: number;
  y: number;
}

export const PersonaCursor: React.FC = () => {
  const { theme, reducedMotion } = usePersonaTheme();
  const [enabled, setEnabled] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: -100, y: -100 });
  const [trails, setTrails] = useState<TrailParticle[]>([]);
  const trailIdRef = useRef<number>(0);
  const lastTrailMsRef = useRef<number>(0);

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(finePointer.matches);
    sync();
    finePointer.addEventListener('change', sync);
    return () => finePointer.removeEventListener('change', sync);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const onMouseMove = (e: MouseEvent) => {
      setVisible(true);
      setPos({ x: e.clientX, y: e.clientY });

      const now = performance.now();
      if ((theme === 'p4' || theme === 'p5') && now - lastTrailMsRef.current > 55) {
        lastTrailMsRef.current = now;
        const id = ++trailIdRef.current;
        setTrails((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }]);
        window.setTimeout(() => {
          setTrails((prev) => prev.filter((p) => p.id !== id));
        }, 320);
      }
    };

    const onMouseLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled, theme]);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="persona-cursor"
      className="pointer-events-none fixed inset-0 z-[130] overflow-hidden"
    >
      {/* Trailing pop particles (P4) / sparks (P5) */}
      {trails.map((pt, idx) => (
        <div
          key={pt.id}
          className="fixed -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300"
          style={{
            left: pt.x,
            top: pt.y,
            opacity: (idx + 1) / (trails.length + 2),
          }}
        >
          {theme === 'p4' ? (
            <div
              className="h-2.5 w-2.5 rotate-45 border"
              style={{
                background: 'var(--bg-base)',
                borderColor: 'var(--accent-primary)',
              }}
            />
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12">
              <polygon
                points="6,0 7.5,4.5 12,6 7.5,7.5 6,12 4.5,7.5 0,6 4.5,4.5"
                style={{ fill: 'var(--accent-primary)' }}
              />
            </svg>
          )}
        </div>
      ))}

      {/* Active Era Reticle SVG */}
      <div
        className="fixed -translate-x-1/2 -translate-y-1/2"
        style={{
          left: pos.x,
          top: pos.y,
        }}
      >
        {theme === 'p3' && (
          <svg
            width="30"
            height="30"
            viewBox="0 0 30 30"
            className="cursor-reticle-spin"
          >
            <circle
              cx="15"
              cy="15"
              r="10"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="1.75"
              strokeDasharray="6 4"
            />
            <line x1="15" y1="1" x2="15" y2="7" stroke="var(--accent-primary)" strokeWidth="2" />
            <line x1="15" y1="23" x2="15" y2="29" stroke="var(--accent-primary)" strokeWidth="2" />
            <line x1="1" y1="15" x2="7" y2="15" stroke="var(--accent-primary)" strokeWidth="2" />
            <line x1="23" y1="15" x2="29" y2="15" stroke="var(--accent-primary)" strokeWidth="2" />
            <circle cx="15" cy="15" r="2" fill="var(--text-primary)" />
          </svg>
        )}

        {theme === 'p4' && (
          <svg width="26" height="26" viewBox="0 0 26 26">
            <polygon
              points="15,4 24,15 15,24 4,15"
              style={{ fill: 'var(--accent-primary)' }}
            />
            <polygon
              points="13,2 22,13 13,22 2,13"
              style={{
                fill: 'var(--bg-base)',
                stroke: 'var(--accent-primary)',
                strokeWidth: 2.5,
              }}
            />
            <rect
              x="10.5"
              y="10.5"
              width="5"
              height="5"
              transform="rotate(45 13 13)"
              style={{ fill: 'var(--accent-secondary)' }}
            />
          </svg>
        )}

        {theme === 'p5' && (
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            style={{ transform: 'rotate(-14deg)' }}
          >
            <polygon
              points="14,1 17.5,10 27,10.5 19.5,16.5 22,26 14,20.5 6,26 8.5,16.5 1,10.5 10.5,10"
              style={{
                fill: 'var(--accent-primary)',
                stroke: 'var(--accent-secondary)',
                strokeWidth: 1.8,
              }}
            />
          </svg>
        )}
      </div>
    </div>
  );
};
