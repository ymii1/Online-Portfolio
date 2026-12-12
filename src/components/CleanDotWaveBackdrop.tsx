import React, { useEffect, useRef } from 'react';
import { usePersonaTheme } from '../context/ThemeContext';

/**
 * Minimalist 3D undulating dot-wave ribbon backdrop for Clean Studio Mode (Light & Dark).
 * Performance guardrails:
 *  - Single <canvas>, zero React re-renders during animation
 *  - Capped at ~30fps and max 1.5 DPR for virtually zero CPU/GPU overhead
 *  - Automatically pauses when tab is hidden (`document.hidden`)
 *  - Renders a single calm static wave frame when `prefers-reduced-motion` is active
 *  - Strictly theme-token driven via `--wave-dot-rgb` and `--wave-dot-muted-rgb`
 */
export const CleanDotWaveBackdrop: React.FC = React.memo(() => {
  const { theme, isPersonaMode, reducedMotion } = usePersonaTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isPersonaMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const readTokens = () => {
      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue('--wave-dot-rgb').trim() || '15, 118, 110';
      const muted = styles.getPropertyValue('--wave-dot-muted-rgb').trim() || '68, 64, 60';
      return { accent, muted };
    };

    let colors = readTokens();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 48;
    let rows = 18;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (width < 640) {
        cols = 28;
        rows = 14;
      } else if (width < 1024) {
        cols = 38;
        rows = 16;
      } else {
        cols = 48;
        rows = 18;
      }
      colors = readTokens();
    };

    resize();

    // Subtle smoothed pointer drift
    let targetMx = 0;
    let targetMy = 0;
    let smoothMx = 0;
    let smoothMy = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion) return;
      targetMx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetMy = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      smoothMx += (targetMx - smoothMx) * 0.04;
      smoothMy += (targetMy - smoothMy) * 0.04;

      const isDark = theme === 'clean-dark';
      const baseAlphaMax = isDark ? 0.58 : 0.52;
      const fov = Math.min(width, 1280) * 0.55 + 260;
      const spanX = width * 1.48;
      const spanZ = 560;
      const centerX = width * 0.5;
      const ribbonBaseY = height * 0.48 + smoothMy * 20;

      // Render back-to-front for natural depth layering
      for (let r = rows - 1; r >= 0; r--) {
        const v = r / (rows - 1); // 0 = near, 1 = far
        const z = 110 + v * spanZ;
        const perspective = fov / (fov + z);

        // Smooth depth taper at near & far ribbon edges
        const depthEdgeFade = Math.sin(v * Math.PI);

        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1); // 0 = left, 1 = right
          const xNorm = u - 0.5;

          // Two intersecting silk harmonics + graceful diagonal sweep across the viewport
          const wave1 = Math.sin(u * 5.8 + timeSec * 0.72 + v * 3.1) * 44;
          const wave2 = Math.cos(u * 3.4 - timeSec * 0.46 + v * 4.6) * 32;
          const diagonalSweep = (0.5 - u) * height * 0.42 + Math.sin(u * Math.PI * 1.35) * 64;
          const crest = (wave1 + wave2) / 76; // ~ -1..1

          const worldX = xNorm * spanX + smoothMx * 36 * (1 - v);
          const worldY = wave1 + wave2 + diagonalSweep + (v - 0.48) * 310;

          const screenX = centerX + worldX * perspective;
          const screenY = ribbonBaseY + worldY * perspective;

          if (screenX < -12 || screenX > width + 12 || screenY < -12 || screenY > height + 12) {
            continue;
          }

          // Gentle horizontal taper at screen edges
          const horizFade = Math.min(1, u * 7, (1 - u) * 7);
          const crestBoost = 0.62 + Math.max(0, crest) * 0.38;
          const alpha = Math.max(
            0.05,
            baseAlphaMax * (0.34 + 0.66 * depthEdgeFade) * horizFade * crestBoost,
          );

          const radius = Math.max(
            1.0,
            (1.35 + (1 - v) * 1.65 + Math.max(0, crest) * 0.55) * perspective,
          );
          const rgb = crest > 0.1 ? colors.accent : colors.muted;

          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (reducedMotion) {
      drawFrame(1.4);
      window.addEventListener('resize', resize, { passive: true });
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let lastDraw = 0;
    const start = performance.now();

    const loop = (now: number) => {
      if (!document.hidden && now - lastDraw >= 32) {
        lastDraw = now;
        drawFrame((now - start) / 1000);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    drawFrame(0);
    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isPersonaMode, reducedMotion, theme]);

  if (isPersonaMode) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="clean-dot-wave"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
});
