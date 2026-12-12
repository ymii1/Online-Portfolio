import React, { useEffect, useRef } from 'react';
import { PersonaTheme, usePersonaTheme } from '../context/ThemeContext';

const ERA_BACKGROUNDS: Record<PersonaTheme, string> = {
  p3: './backgrounds/bg-p3.jpg',
  p4: './backgrounds/bg-p4.jpg',
  p5: './backgrounds/bg-p5.jpg',
};

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

const P3LightMotesCanvas: React.FC<{ active: boolean; reducedMotion: boolean }> = ({
  active,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const MAX_PARTICLES = 25;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const motes: Mote[] = Array.from({ length: MAX_PARTICLES }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.4,
      vy: 0.25 + Math.random() * 0.6,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.18 + Math.random() * 0.38,
    }));

    const accentColor =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--accent-primary')
        .trim() || 'currentColor';

    const draw = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = accentColor;

      for (const m of motes) {
        m.y -= m.vy;
        m.x += m.vx;
        if (m.y < -8) {
          m.y = height + 8;
          m.x = Math.random() * width;
        }
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;

        ctx.globalAlpha = m.alpha;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
};

export const PersonaBackdrop: React.FC = () => {
  const { theme, crtEnabled, reducedMotion } = usePersonaTheme();
  const artworkRef = useRef<HTMLDivElement | null>(null);

  // Preload all three era backgrounds for instant, flicker-free switching
  useEffect(() => {
    Object.values(ERA_BACKGROUNDS).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Direct DOM parallax for P5 — zero React re-renders on mousemove
  useEffect(() => {
    if (theme !== 'p5' || reducedMotion) {
      if (artworkRef.current) {
        artworkRef.current.style.transform = 'scale(1.01)';
      }
      return;
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!artworkRef.current) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      const cx = Math.max(-10, Math.min(10, nx * 20));
      const cy = Math.max(-10, Math.min(10, ny * 20));
      artworkRef.current.style.transform = `scale(1.04) translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [theme, reducedMotion]);

  if (theme === 'clean' || theme === 'clean-dark') return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{ background: 'var(--bg-base)' }}
      >
        {/* Full-bleed Persona Era Artwork Layer (softened for long-session eye comfort) */}
        <div
          ref={artworkRef}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-150 ease-out"
          style={{
            opacity: theme === 'p4' ? 0.62 : 0.74,
            backgroundImage: `url(${ERA_BACKGROUNDS[theme]})`,
            transform: 'scale(1.01)',
            willChange: 'transform',
          }}
        />

        {/* Eye-comfort readability scrim — softens glare while keeping era framing unmistakable */}
        <div
          className="absolute inset-0"
          style={{
            background:
              theme === 'p4'
                ? 'radial-gradient(ellipse 76% 76% at center, var(--era-comfort-scrim) 0%, color-mix(in srgb, var(--era-comfort-scrim) 45%, transparent) 100%)'
                : 'radial-gradient(ellipse 74% 74% at center, var(--era-comfort-scrim) 0%, transparent 92%)',
          }}
        />

        {/* P3 Ambient Rising Cyan Light Motes (max 25 particles, pauses when tab hidden) */}
        <P3LightMotesCanvas active={theme === 'p3'} reducedMotion={reducedMotion} />
      </div>

      {/* P4 Subtle Toggleable CRT Scanlines Overlay (opacity: 0.04) */}
      {theme === 'p4' && crtEnabled && !reducedMotion && (
        <div className="p4-crt-overlay" aria-hidden="true" />
      )}
    </>
  );
};
