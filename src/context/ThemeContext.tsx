import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PersonaAudioApi, usePersonaAudio } from '../hooks/usePersonaAudio';

export type PersonaEra = 'p3' | 'p4' | 'p5';
export type PortfolioTheme = 'clean' | PersonaEra;
export type PersonaTheme = PersonaEra; // backward-compatible alias for tracks/era maps

export interface EraMeta {
  id: PortfolioTheme;
  shortLabel: string;
  eraName: string;
  subtitle: string;
  splashText: string;
  trackTitle: string;
}

export const PERSONA_ERAS: Record<PersonaEra, EraMeta> = {
  p3: {
    id: 'p3',
    shortLabel: 'P3',
    eraName: 'DARK HOUR',
    subtitle: 'Reload',
    splashText: 'DARK HOUR // 00:00',
    trackTitle: "NOW PLAYING // IT'S GOING DOWN NOW",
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

const CLEAN_META: EraMeta = {
  id: 'clean',
  shortLabel: 'CLEAN',
  eraName: 'STUDIO',
  subtitle: 'Calm Editorial',
  splashText: 'STUDIO MODE',
  trackTitle: '',
};

interface ThemeContextValue {
  theme: PortfolioTheme;
  isPersonaMode: boolean;
  eraMeta: EraMeta;
  setTheme: (next: PortfolioTheme) => void;
  togglePersonaMode: () => void;
  transitionTarget: PersonaEra | null;
  crtEnabled: boolean;
  toggleCrt: () => void;
  reducedMotion: boolean;
  audio: PersonaAudioApi;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): PortfolioTheme {
  if (typeof window === 'undefined') return 'clean';
  try {
    const saved = localStorage.getItem('persona-theme');
    if (saved === 'clean' || saved === 'p3' || saved === 'p4' || saved === 'p5') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'clean';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<PortfolioTheme>(getInitialTheme);
  const [lastPersonaEra, setLastPersonaEra] = useState<PersonaEra>('p5');
  const [transitionTarget, setTransitionTarget] = useState<PersonaEra | null>(null);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const audio = usePersonaAudio();
  const timersRef = useRef<number[]>([]);

  const isPersonaMode = theme !== 'clean';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('persona-theme', theme);
    } catch {
      // ignore storage errors
    }
    if (theme !== 'clean') {
      setLastPersonaEra(theme);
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
    (next: PortfolioTheme) => {
      if (next === theme) return;

      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];

      // Switching back to Clean Mode is instant and calm (no loud splash)
      if (next === 'clean') {
        setTransitionTarget(null);
        setThemeState('clean');
        return;
      }

      audio.playSlash();

      if (reducedMotion) {
        setTransitionTarget(next);
        const t1 = window.setTimeout(() => setThemeState(next), 75);
        const t2 = window.setTimeout(() => setTransitionTarget(null), 160);
        timersRef.current = [t1, t2];
        return;
      }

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

  const togglePersonaMode = useCallback(() => {
    if (theme === 'clean') {
      setTheme(lastPersonaEra);
    } else {
      setTheme('clean');
    }
  }, [theme, lastPersonaEra, setTheme]);

  const toggleCrt = useCallback(() => {
    audio.playTick();
    setCrtEnabled((prev) => !prev);
  }, [audio]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isPersonaMode,
        eraMeta: theme === 'clean' ? CLEAN_META : PERSONA_ERAS[theme],
        setTheme,
        togglePersonaMode,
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
