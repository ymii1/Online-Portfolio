import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PersonaAudioApi, usePersonaAudio } from '../hooks/usePersonaAudio';

export type PersonaTheme = 'p3' | 'p4' | 'p5';

export interface EraMeta {
  id: PersonaTheme;
  shortLabel: string;
  eraName: string;
  subtitle: string;
  splashText: string;
  trackTitle: string;
}

export const PERSONA_ERAS: Record<PersonaTheme, EraMeta> = {
  p3: {
    id: 'p3',
    shortLabel: 'P3',
    eraName: 'DARK HOUR',
    subtitle: 'Reload',
    splashText: 'DARK HOUR // 00:00',
    trackTitle: 'NOW PLAYING // MASS DESTRUCTION (LO-FI)',
  },
  p4: {
    id: 'p4',
    shortLabel: 'P4',
    eraName: 'MIDNIGHT CHANNEL',
    subtitle: 'Golden',
    splashText: 'MIDNIGHT CHANNEL // ON AIR',
    trackTitle: 'NOW PLAYING // REACH OUT TO THE TRUTH',
  },
  p5: {
    id: 'p5',
    shortLabel: 'P5',
    eraName: 'METAVERSE',
    subtitle: 'Royal',
    splashText: 'TAKE YOUR HEART',
    trackTitle: 'NOW PLAYING // LAST SURPRISE',
  },
};

interface ThemeContextValue {
  theme: PersonaTheme;
  eraMeta: EraMeta;
  setTheme: (next: PersonaTheme) => void;
  transitionTarget: PersonaTheme | null;
  crtEnabled: boolean;
  toggleCrt: () => void;
  reducedMotion: boolean;
  audio: PersonaAudioApi;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): PersonaTheme {
  if (typeof window === 'undefined') return 'p5';
  try {
    const saved = localStorage.getItem('persona-theme');
    if (saved === 'p3' || saved === 'p4' || saved === 'p5') return saved;
  } catch {
    // ignore storage errors
  }
  return 'p5';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<PersonaTheme>(getInitialTheme);
  const [transitionTarget, setTransitionTarget] = useState<PersonaTheme | null>(null);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const audio = usePersonaAudio(theme);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('persona-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const setTheme = useCallback(
    (next: PersonaTheme) => {
      if (next === theme) return;

      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      audio.playSlash();

      if (reducedMotion) {
        // 150ms crossfade fallback under prefers-reduced-motion
        setTransitionTarget(next);
        const t1 = window.setTimeout(() => setThemeState(next), 75);
        const t2 = window.setTimeout(() => setTransitionTarget(null), 160);
        timersRef.current = [t1, t2];
        return;
      }

      // Full-screen era splash (640ms total), swapping data-theme at exact 100% coverage midpoint (320ms)
      setTransitionTarget(next);
      const tMid = window.setTimeout(() => {
        setThemeState(next);
      }, 320);
      const tEnd = window.setTimeout(() => {
        setTransitionTarget(null);
      }, 650);
      timersRef.current = [tMid, tEnd];
    },
    [theme, reducedMotion, audio],
  );

  const toggleCrt = useCallback(() => {
    audio.playTick();
    setCrtEnabled((prev) => !prev);
  }, [audio]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        eraMeta: PERSONA_ERAS[theme],
        setTheme,
        transitionTarget,
        crtEnabled,
        toggleCrt,
        reducedMotion,
        audio,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function usePersonaTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('usePersonaTheme must be used inside ThemeProvider');
  }
  return ctx;
}
