import React, { useEffect, useRef } from 'react';
import { usePersonaTheme } from '../context/ThemeContext';
import { CAT_RIPPLE_EVENT, CatRippleDetail } from '../utils/catEvents';

interface DotSeed {
  u: number;
  v: number;
  jitterX: number;
  jitterY: number;
  sizeBias: number;
  phaseJitter: number;
  ribbon: 0 | 1;
}

interface WavePreset {
  slopeDir: 1 | -1;
  slopeStrength: number;
  freq1: number;
  freq2: number;
  freq3: number;
  vFreq1: number;
  vFreq2: number;
  speed1: number;
  speed2: number;
  phase1: number;
  phase2: number;
  phase3: number;
  amp1: number;
  amp2: number;
  amp3: number;
  ribbonCenterY: number;
  dualRibbon: boolean;
}

function createRandomWavePreset(): WavePreset {
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  const slopeDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  return {
    slopeDir,
    slopeStrength: rand(0.22, 0.44),
    freq1: rand(4.4, 6.8),
    freq2: rand(2.3, 4.2),
    freq3: rand(7.2, 9.8),
    vFreq1: rand(2.2, 3.8),
    vFreq2: rand(3.4, 5.4),
    speed1: rand(0.45, 0.78) * (Math.random() < 0.5 ? 1 : -1),
    speed2: rand(0.32, 0.58) * (Math.random() < 0.5 ? 1 : -1),
    phase1: rand(0, Math.PI * 2),
    phase2: rand(0, Math.PI * 2),
    phase3: rand(0, Math.PI * 2),
    amp1: rand(34, 52),
    amp2: rand(22, 38),
    amp3: rand(8, 16),
    ribbonCenterY: rand(0.42, 0.58),
    dualRibbon: Math.random() < 0.55,
  };
}

function buildDotSeeds(cols: number, rows: number, dualRibbon: boolean): DotSeed[] {
  const seeds: DotSeed[] = [];
  const mainRows = dualRibbon ? Math.max(10, Math.round(rows * 0.72)) : rows;
  const accentRows = dualRibbon ? Math.max(5, rows - mainRows) : 0;

  for (let r = mainRows - 1; r >= 0; r--) {
    const v = r / Math.max(1, mainRows - 1);
    for (let c = 0; c < cols; c++) {
      const u = c / Math.max(1, cols - 1);
      seeds.push({
        u,
        v,
        jitterX: (Math.random() - 0.5) * 0.012,
        jitterY: (Math.random() - 0.5) * 10,
        sizeBias: 0.85 + Math.random() * 0.35,
        phaseJitter: (Math.random() - 0.5) * 0.16,
        ribbon: 0,
      });
    }
  }

  if (accentRows > 0) {
    const accentCols = Math.max(20, Math.round(cols * 0.72));
    for (let r = accentRows - 1; r >= 0; r--) {
      const v = r / Math.max(1, accentRows - 1);
      for (let c = 0; c < accentCols; c++) {
        const u = c / Math.max(1, accentCols - 1);
        seeds.push({
          u,
          v,
          jitterX: (Math.random() - 0.5) * 0.015,
          jitterY: (Math.random() - 0.5) * 12,
          sizeBias: 0.75 + Math.random() * 0.3,
          phaseJitter: (Math.random() - 0.5) * 0.22,
          ribbon: 1,
        });
      }
    }
  }

  return seeds;
}

/**
 * Generative 3D undulating dot-wave backdrop for Clean Studio Mode (Light & Dark).
 * Rolls a fresh organic wave topography on every visit, reacts softly to cursor ripples
 * and scroll depth, and stays lag-free via pre-allocated seeds, ~30fps cap, and DPR <= 1.5.
 */
export const CleanDotWaveBackdrop: React.FC = React.memo(() => {
  const { theme, isPersonaMode, reducedMotion } = usePersonaTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const presetRef = useRef<WavePreset | null>(null);

  if (!presetRef.current) {
    presetRef.current = createRandomWavePreset();
  }

  useEffect(() => {
    if (isPersonaMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const preset = presetRef.current!;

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
    let seeds: DotSeed[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = width < 640 ? 28 : width < 1024 ? 38 : 48;
      const rows = width < 640 ? 14 : width < 1024 ? 17 : 20;
      seeds = buildDotSeeds(cols, rows, preset.dualRibbon);
      colors = readTokens();
    };

    resize();

    // Pointer state for gentle magnetic water-ripple + ambient parallax
    let rawMouseX = -9999;
    let rawMouseY = -9999;
    let pointerActive = false;
    let targetMx = 0;
    let targetMy = 0;
    let smoothMx = 0;
    let smoothMy = 0;
    let scrollPhase = (window.scrollY || 0) * 0.0016;
    let smoothScroll = scrollPhase;

    // Expanding concentric paw-ripples triggered when Tutong or Shadow lands/sprints!
    const catRipples: Array<{ x: number; y: number; startMs: number; strength: number }> = [];
    const onCatRipple = (e: Event) => {
      if (reducedMotion) return;
      const detail = (e as CustomEvent<CatRippleDetail>).detail;
      if (!detail) return;
      catRipples.push({
        x: detail.x,
        y: detail.y,
        startMs: performance.now(),
        strength: detail.strength ?? 1,
      });
      if (catRipples.length > 4) catRipples.shift();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion) return;
      rawMouseX = e.clientX;
      rawMouseY = e.clientY;
      pointerActive = true;
      targetMx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetMy = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerActive = false;
      targetMx = 0;
      targetMy = 0;
    };

    const onScroll = () => {
      scrollPhase = (window.scrollY || 0) * 0.0016;
    };

    const drawFrame = (timeSec: number, nowMs: number) => {
      ctx.clearRect(0, 0, width, height);

      // Prune expired cat ripples (> 1150ms old)
      for (let r = catRipples.length - 1; r >= 0; r--) {
        if (nowMs - catRipples[r].startMs > 1150) {
          catRipples.splice(r, 1);
        }
      }

      smoothMx += (targetMx - smoothMx) * 0.045;
      smoothMy += (targetMy - smoothMy) * 0.045;
      smoothScroll += (scrollPhase - smoothScroll) * 0.08;

      const isDark = theme === 'clean-dark';
      const baseAlphaMax = isDark ? 0.56 : 0.5;
      const fov = Math.min(width, 1280) * 0.55 + 260;
      const spanX = width * 1.48;
      const spanZ = 560;
      const centerX = width * 0.5;
      const ribbonBaseY = height * preset.ribbonCenterY + smoothMy * 18;
      const rippleRadius = 155;
      const rippleRadiusSq = rippleRadius * rippleRadius;

      for (let i = 0; i < seeds.length; i++) {
        const dot = seeds[i];
        const isSecondary = dot.ribbon === 1;
        const u = dot.u + dot.jitterX;
        const v = dot.v;
        const xNorm = u - 0.5;

        const z = (isSecondary ? 190 : 105) + v * spanZ;
        const perspective = fov / (fov + z);
        const depthEdgeFade = Math.sin(v * Math.PI);

        // Multi-octave randomized wave harmonics + gentle scroll drift
        const t1 = timeSec * preset.speed1 + smoothScroll * (isSecondary ? -0.9 : 1.15);
        const t2 = timeSec * preset.speed2 - smoothScroll * 0.7;

        const wave1 =
          Math.sin(u * preset.freq1 + t1 + v * preset.vFreq1 + preset.phase1 + dot.phaseJitter) *
          (isSecondary ? preset.amp1 * 0.85 : preset.amp1);
        const wave2 =
          Math.cos(u * preset.freq2 + t2 + v * preset.vFreq2 + preset.phase2) *
          (isSecondary ? preset.amp2 * 0.9 : preset.amp2);
        const wave3 =
          Math.sin(u * preset.freq3 - t1 * 0.65 + v * 1.9 + preset.phase3) * preset.amp3;

        // Secondary ribbon sweeps gently counter-angled to create silk-like intersections
        const slopeSign = isSecondary ? -preset.slopeDir : preset.slopeDir;
        const diagonalSweep =
          slopeSign * (0.5 - u) * height * (isSecondary ? preset.slopeStrength * 0.85 : preset.slopeStrength) +
          Math.sin(u * Math.PI * 1.3 + preset.phase2 * 0.25) * (isSecondary ? -42 : 54);

        const crest = (wave1 + wave2 + wave3) / (preset.amp1 + preset.amp2 + preset.amp3);

        const worldX = xNorm * spanX + smoothMx * (isSecondary ? -26 : 34) * (1 - v);
        const worldY =
          wave1 +
          wave2 +
          wave3 +
          diagonalSweep +
          dot.jitterY +
          (v - 0.48) * (isSecondary ? 220 : 300) +
          (isSecondary ? -height * 0.08 : 0);

        let screenX = centerX + worldX * perspective;
        let screenY = ribbonBaseY + worldY * perspective;

        if (screenX < -16 || screenX > width + 16 || screenY < -16 || screenY > height + 16) {
          continue;
        }

        // Subtle cursor water-ripple swell when moving over open space
        let rippleBoost = 0;
        if (pointerActive && !reducedMotion) {
          const dx = screenX - rawMouseX;
          const dy = screenY - rawMouseY;
          const distSq = dx * dx + dy * dy;
          if (distSq < rippleRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / rippleRadius;
            const swell = falloff * falloff;
            rippleBoost = swell;
            screenY -= swell * 16;
            screenX += (dx / dist) * swell * 7;
          }
        }

        // Expanding paw-splash ripples from Tutong & Shadow landings/hops
        if (catRipples.length > 0 && !reducedMotion) {
          for (let r = 0; r < catRipples.length; r++) {
            const rp = catRipples[r];
            const age = (nowMs - rp.startMs) / 1150;
            const ringR = 24 + age * 210;
            const band = 58;
            const dx = screenX - rp.x;
            const dy = screenY - rp.y;
            const distSq = dx * dx + dy * dy;
            const maxR = ringR + band;
            if (distSq < maxR * maxR && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const delta = Math.abs(dist - ringR);
              if (delta < band) {
                const wave = (1 - delta / band) * (1 - age) * rp.strength;
                const boost = wave * wave;
                rippleBoost = Math.min(1.2, rippleBoost + boost * 1.15);
                screenY -= boost * 22;
                screenX += (dx / dist) * boost * 10;
              }
            }
          }
        }

        const horizFade = Math.min(1, dot.u * 7, (1 - dot.u) * 7);
        const crestBoost = 0.58 + Math.max(0, crest) * 0.42;
        const ribbonScale = isSecondary ? 0.72 : 1;
        const alpha = Math.min(
          0.72,
          Math.max(
            0.04,
            baseAlphaMax *
              ribbonScale *
              (0.32 + 0.68 * depthEdgeFade) *
              horizFade *
              crestBoost +
              rippleBoost * 0.28,
          ),
        );

        const radius = Math.max(
          0.95,
          ((1.25 + (1 - v) * 1.55 + Math.max(0, crest) * 0.55) * dot.sizeBias + rippleBoost * 1.1) *
            perspective,
        );

        const useAccent = rippleBoost > 0.14 || crest > (isSecondary ? -0.05 : 0.12);
        ctx.fillStyle = `rgba(${useAccent ? colors.accent : colors.muted}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawFrame(1.8, performance.now());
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
        drawFrame((now - start) / 1000, now);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    drawFrame(0, start);
    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener(CAT_RIPPLE_EVENT, onCatRipple);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener(CAT_RIPPLE_EVENT, onCatRipple);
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
