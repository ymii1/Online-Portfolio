import { useCallback, useEffect, useRef, useState } from 'react';
import type { PersonaTheme } from '../context/ThemeContext';

export interface PersonaAudioApi {
  muted: boolean;
  isPlaying: boolean;
  toggleMute: () => void;
  toggleMusic: () => void;
  playTick: () => void;
  playBlip: () => void;
  playConfirm: () => void;
  playError: () => void;
  playSlash: () => void;
  playCardFlip: () => void;
  playLevelUp: () => void;
}

// Gentle retro lo-fi chord voicings per Persona era (frequencies in Hz)
const ERA_CHORDS: Record<PersonaTheme, number[][]> = {
  // P3: Cool minor-9th nocturnal Rhodes progression
  p3: [
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 349.23], // G7
    [164.81, 196.0, 246.94, 293.66], // Em7
  ],
  // P4: Bright upbeat pop-jazz Golden progression
  p4: [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [293.66, 349.23, 440.0, 523.25], // Dm7
    [329.63, 392.0, 493.88, 587.33], // Em7
    [349.23, 440.0, 523.25, 659.25], // Fmaj7
  ],
  // P5: Acid-jazz Velvet/Shibuya funk progression
  p5: [
    [196.0, 233.08, 293.66, 349.23], // Gm7
    [261.63, 311.13, 392.0, 466.16], // Cm7
    [233.08, 293.66, 349.23, 440.0], // Bbmaj7
    [220.0, 277.18, 329.63, 392.0], // A7
  ],
};

export function usePersonaAudio(activeTheme: PersonaTheme): PersonaAudioApi {
  // Muted by default per accessibility and RPG audio spec
  const [muted, setMuted] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const mutedRef = useRef<boolean>(true);
  const playingRef = useRef<boolean>(false);
  const themeRef = useRef<PersonaTheme>(activeTheme);
  const ctxRef = useRef<AudioContext | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const stepRef = useRef<number>(0);
  const lastBlipRef = useRef<number>(0);

  useEffect(() => {
    themeRef.current = activeTheme;
  }, [activeTheme]);

  const ensureContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const stopLoopTimer = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  const triggerLoFiChord = useCallback(() => {
    if (mutedRef.current || !playingRef.current || document.hidden) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const chords = ERA_CHORDS[themeRef.current];
    const notes = chords[stepRef.current % chords.length];
    stepRef.current += 1;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);
    filter.connect(ctx.destination);

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.016, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.18);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 1.22);
    });
  }, [ensureContext]);

  const startLoopTimer = useCallback(() => {
    stopLoopTimer();
    triggerLoFiChord();
    loopTimerRef.current = window.setInterval(triggerLoFiChord, 1280);
  }, [stopLoopTimer, triggerLoFiChord]);

  useEffect(() => {
    return () => stopLoopTimer();
  }, [stopLoopTimer]);

  const playConfirmRaw = useCallback((ctx: AudioContext) => {
    const now = ctx.currentTime;
    [660, 990].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.045;
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.038, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.09);
    });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      if (next) {
        playingRef.current = false;
        setIsPlaying(false);
        stopLoopTimer();
      } else {
        const ctx = ensureContext();
        if (ctx) playConfirmRaw(ctx);
      }
      return next;
    });
  }, [ensureContext, playConfirmRaw, stopLoopTimer]);

  const toggleMusic = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      playingRef.current = next;
      if (next) {
        if (mutedRef.current) {
          mutedRef.current = false;
          setMuted(false);
        }
        ensureContext();
        startLoopTimer();
      } else {
        stopLoopTimer();
      }
      return next;
    });
  }, [ensureContext, startLoopTimer, stopLoopTimer]);

  const playTick = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.03);
    gain.gain.setValueAtTime(0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  }, [ensureContext]);

  const playBlip = useCallback(() => {
    if (mutedRef.current) return;
    const nowMs = performance.now();
    if (nowMs - lastBlipRef.current < 48) return;
    lastBlipRef.current = nowMs;

    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(740 + (Math.random() * 80 - 40), now);
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }, [ensureContext]);

  const playConfirm = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureContext();
    if (ctx) playConfirmRaw(ctx);
  }, [ensureContext, playConfirmRaw]);

  const playError = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.14);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }, [ensureContext]);

  const playSlash = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.16);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }, [ensureContext]);

  const playCardFlip = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.085);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }, [ensureContext]);

  const playLevelUp = useCallback(() => {
    if (mutedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.04, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }, [ensureContext]);

  return {
    muted,
    isPlaying,
    toggleMute,
    toggleMusic,
    playTick,
    playBlip,
    playConfirm,
    playError,
    playSlash,
    playCardFlip,
    playLevelUp,
  };
}
