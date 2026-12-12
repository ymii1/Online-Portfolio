import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PersonaAudioApi, usePersonaAudio } from '../hooks/usePersonaAudio';

export type PersonaEra = 'p3' | 'p4' | 'p5';
export type CleanVariant = 'clean' | 'clean-dark';
export type PortfolioTheme = CleanVariant | PersonaEra;
export type PersonaTheme = PersonaEra;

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

const CLEAN_META: Record<CleanVariant, EraMeta> = {
  clean: {
    id: 'clean',
    shortLabel: 'CLEAN',
    eraName: 'STUDIO LIGHT',
    subtitle: 'Calm Editorial',
    splashText: 'STUDIO MODE',
    trackTitle: '',
  },
  'clean-dark': {
    id: 'clean-dark',
    shortLabel: 'DARK',
    eraName: 'STUDIO DARK',
    subtitle: 'Calm Dark',
    splashText: 'STUDIO DARK',
    trackTitle: '',
  },
};

interface ThemeContextValue {
  theme: PortfolioTheme;
  isPersonaMode: boolean;
  isCleanDark: boolean;
  eraMeta: EraMeta;
  setTheme: (next: PortfolioTheme) => void;
  toggleCleanDark: () => void;
  togglePersonaMode: () => void;
  transitionTarget: PersonaEra | null;
  crtEnabled: boolean;
  toggleCrt: () => void;
  reducedMotion: boolean;
  audio: PersonaAudioApi;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isPersonaTheme(t: PortfolioTheme): t is PersonaEra {
  return t === 'p3' || t === 'p4' || t === 'p5';
}

function getInitialTheme(): PortfolioTheme {
  if (typeof window === 'undefined') return 'clean';
  try {
    const saved = localStorage.getItem('persona-theme');
    if (
      saved === 'clean' ||
      saved === 'clean-dark' ||
      saved === 'p3' ||
      saved === 'p4' ||
      saved === 'p5'
    ) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'clean';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<PortfolioTheme>(getInitialTheme);
  const [lastCleanVariant, setLastCleanVariant] = useState<CleanVariant>(() =>
    getInitialTheme() === 'clean-dark' ? 'clean-dark' : 'clean',
  );
  const [lastPersonaEra, setLastPersonaEra] = useState<PersonaEra>('p5');
  const [transitionTarget, setTransitionTarget] = useState<PersonaEra | null>(null);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const audio = usePersonaAudio();
  const timersRef = useRef<number[]>([]);

  const isPersonaMode = isPersonaTheme(theme);
  const isCleanDark = theme === 'clean-dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('persona-theme', theme);
    } catch {
      // ignore storage errors
    }
    if (isPersonaTheme(theme)) {
      setLastPersonaEra(theme);
    } else {
      setLastCleanVariant(theme);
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

      // Switching to Clean Light or Clean Dark is instant & calm (zero flashing splash)
      if (!isPersonaTheme(next)) {
        setTransitionTarget(null);
        setThemeState(next);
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

  const toggleCleanDark = useCallback(() => {
    setTheme(theme === 'clean-dark' ? 'clean' : 'clean-dark');
  }, [theme, setTheme]);

  const togglePersonaMode = useCallback(() => {
    if (!isPersonaTheme(theme)) {
      setTheme(lastPersonaEra);
    } else {
      setTheme(lastCleanVariant);
    }
  }, [theme, lastPersonaEra, lastCleanVariant, setTheme]);

  const toggleCrt = useCallback(() => {
    audio.playTick();
    setCrtEnabled((prev) => !prev);
  }, [audio]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isPersonaMode,
        isCleanDark,
        eraMeta: isPersonaTheme(theme) ? PERSONA_ERAS[theme] : CLEAN_META[theme],
        setTheme,
        toggleCleanDark,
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
