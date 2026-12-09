import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { sfx } from '../utils/sfx';

export type PersonaTheme = 'p3' | 'p4' | 'p5';

export interface EraMeta {
  id: PersonaTheme;
  shortLabel: string;
  eraName: string;
  subtitle: string;
  wipePrimary: string;
  wipeSecondary: string;
}

export const PERSONA_ERAS: Record<PersonaTheme, EraMeta> = {
  p3: {
    id: 'p3',
    shortLabel: 'P3',
    eraName: 'DARK HOUR',
    subtitle: 'Reload',
    wipePrimary: '#00D8FF',
    wipeSecondary: '#050B18',
  },
  p4: {
    id: 'p4',
    shortLabel: 'P4',
    eraName: 'MIDNIGHT CHANNEL',
    subtitle: 'Golden',
    wipePrimary: '#FFE600',
    wipeSecondary: '#111111',
  },
  p5: {
    id: 'p5',
    shortLabel: 'P5',
    eraName: 'METAVERSE',
    subtitle: 'Royal',
    wipePrimary: '#E60012',
    wipeSecondary: '#0D0D0D',
  },
};

interface ThemeContextValue {
  theme: PersonaTheme;
  eraMeta: EraMeta;
  setTheme: (next: PersonaTheme) => void;
  transitionTarget: PersonaTheme | null;
  crtEnabled: boolean;
  toggleCrt: () => void;
  sfxEnabled: boolean;
  toggleSfx: () => void;
  reducedMotion: boolean;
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
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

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

  const setTheme = useCallback(
    (next: PersonaTheme) => {
      if (next === theme) return;
      sfx.play('slash');

      if (reducedMotion) {
        setThemeState(next);
        return;
      }

      setTransitionTarget(next);
      window.setTimeout(() => {
        setThemeState(next);
      }, 210);
      window.setTimeout(() => {
        setTransitionTarget(null);
      }, 520);
    },
    [theme, reducedMotion],
  );

  const toggleCrt = useCallback(() => {
    sfx.play('tick');
    setCrtEnabled((prev) => !prev);
  }, []);

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      sfx.setEnabled(next);
      if (next) sfx.play('confirm');
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        eraMeta: PERSONA_ERAS[theme],
        setTheme,
        transitionTarget,
        crtEnabled,
        toggleCrt,
        sfxEnabled,
        toggleSfx,
        reducedMotion,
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
