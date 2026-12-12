import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { ThemeProvider, usePersonaTheme } from './context/ThemeContext';
import { CommandNav, NAV_ITEMS, NavItem } from './components/CommandNav';
import { StatusSection } from './components/StatusSection';
import { SkillsSection } from './components/SkillsSection';
import { MissionsSection } from './components/MissionsSection';
import { SocialLinksSection } from './components/SocialLinksSection';
import { StudioCat } from './components/StudioCat';
import { CleanDotWaveBackdrop } from './components/CleanDotWaveBackdrop';
import { ThemeTransitionOverlay } from './components/ThemeTransitionOverlay';
import { PROFILE } from './data/profile';

// Lazy-load Persona-only overlays & secret modal so Clean Mode initial load stays fast
const PersonaBackdrop = lazy(() =>
  import('./components/PersonaBackdrop').then((m) => ({ default: m.PersonaBackdrop })),
);
const LevelProgress = lazy(() =>
  import('./components/LevelProgress').then((m) => ({ default: m.LevelProgress })),
);
const PersonaCursor = lazy(() =>
  import('./components/PersonaCursor').then((m) => ({ default: m.PersonaCursor })),
);
const VelvetSwitcher = lazy(() =>
  import('./components/VelvetSwitcher').then((m) => ({ default: m.VelvetSwitcher })),
);
const SecretTerminalModal = lazy(() =>
  import('./components/SecretTerminalModal').then((m) => ({ default: m.SecretTerminalModal })),
);

const KONAMI_SEQ = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const TOTAL_SECRETS = 5;

const PortfolioShell: React.FC = () => {
  const { isPersonaMode, togglePersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [activeSection, setActiveSection] = useState<NavItem['id']>('status');

  // Secret Easter Egg state
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [crownUnlocked, setCrownUnlocked] = useState(false);
  const [catsHidden, setCatsHidden] = useState(false);
  const [zoomiesSignal, setZoomiesSignal] = useState(0);
  const [tutongZoomiesSignal, setTutongZoomiesSignal] = useState(0);
  const [shadowZoomiesSignal, setShadowZoomiesSignal] = useState(0);
  const [morganaSignal, setMorganaSignal] = useState(0);
  const [foundSecrets, setFoundSecrets] = useState<string[]>([]);
  const [toast, setToast] = useState<{ title: string; subtitle: string; count: number } | null>(
    null,
  );

  const keyHistoryRef = useRef<string[]>([]);
  const wordBufferRef = useRef<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const unlockSecret = useCallback(
    (id: string, title: string, subtitle: string) => {
      audio.playLevelUp();
      setFoundSecrets((prev) => {
        const next = prev.includes(id) ? prev : [...prev, id];
        setToast({ title, subtitle, count: next.length });
        return next;
      });
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3800);
    },
    [audio],
  );

  const navigateTo = useCallback((id: NavItem['id']) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Global Easter Egg keyboard listeners (Konami code & "morgana")
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      // 1. Konami sequence
      keyHistoryRef.current = [...keyHistoryRef.current.slice(-(KONAMI_SEQ.length - 1)), key];
      if (
        keyHistoryRef.current.length === KONAMI_SEQ.length &&
        KONAMI_SEQ.every((k, idx) => keyHistoryRef.current[idx] === k)
      ) {
        keyHistoryRef.current = [];
        setCrownUnlocked(true);
        setZoomiesSignal((n) => n + 1);
        setTerminalOpen(true);
        unlockSecret(
          'konami',
          'KONAMI OVERDRIVE',
          'Golden Cat Crown & Secret Dev Console unlocked!',
        );
      }

      // 2. Typing "morgana"
      if (key.length === 1 && /[a-z]/.test(key)) {
        wordBufferRef.current = (wordBufferRef.current + key).slice(-10);
        if (wordBufferRef.current.endsWith('morgana')) {
          wordBufferRef.current = '';
          setMorganaSignal((n) => n + 1);
          unlockSecret('morgana', 'BEDTIME PROTOCOL', 'You summoned Morgana. Time to sleep!');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlockSecret]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id as NavItem['id'];
          setActiveSection(id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Skip Link */}
      <a
        href="#status"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[140] focus:px-4 focus:py-2 focus:font-mono-hud focus:text-xs focus:font-bold"
        style={{
          background: 'var(--accent-primary)',
          color: 'var(--text-on-accent)',
          border: '2px solid var(--border-sharp)',
        }}
      >
        SKIP TO CONTENT
      </a>

      {/* Secret Achievement Unlocked Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            data-testid="secret-toast"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="persona-panel pointer-events-none fixed left-1/2 top-20 z-[135] flex -translate-x-1/2 items-center gap-3 px-4 py-2.5"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--accent-primary)',
            }}
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
              style={{
                background: 'var(--accent-primary)',
                color: 'var(--text-on-accent)',
              }}
            >
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="font-mono-hud text-[10px] font-bold tracking-wider uppercase"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  SECRET UNLOCKED [{toast.count}/{TOTAL_SECRETS}]
                </span>
              </div>
              <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {toast.title} — <span className="font-normal">{toast.subtitle}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle 3D Dot-Wave Backdrop (Clean Light & Dark Modes only) */}
      {!isPersonaMode && <CleanDotWaveBackdrop />}

      {/* Persona-Only RPG Overlays (lazy-loaded on demand) */}
      {isPersonaMode && (
        <Suspense fallback={null}>
          <LevelProgress activeSection={activeSection} />
          <PersonaCursor />
          <PersonaBackdrop />
        </Suspense>
      )}

      {/* Navigation */}
      <CommandNav activeSection={activeSection} onNavigate={navigateTo} />

      {/* UI Engineering Lab Context Banner (Persona Mode only) */}
      {isPersonaMode && (
        <div
          className="relative z-40 border-b px-4 py-1.5 sm:px-6"
          style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 font-mono-hud text-[11px]">
            <span style={{ color: 'var(--text-muted)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>UI ENGINEERING LAB</strong> · Live
              Persona 3 / 4 / 5 Design System Showcase (100% CSS Tokens &amp; Motion)
            </span>
            <button
              type="button"
              onClick={() => {
                audio.playTick();
                togglePersonaMode();
              }}
              className="font-bold underline-offset-4 hover:underline cursor-pointer"
              style={{ color: 'var(--text-highlight)' }}
            >
              ← Return to Clean Portfolio
            </button>
          </div>
        </div>
      )}

      {/* Core Sections */}
      <main className="relative z-10">
        <StatusSection
          onGoToMissions={() => navigateTo('missions')}
          onGoToContact={() => navigateTo('social')}
          onOpenSecretTerminal={() => {
            setTerminalOpen(true);
            unlockSecret('terminal', 'ROOT CONSOLE', 'Secret developer terminal opened!');
          }}
          onCubeSecretSpin={() => {
            unlockSecret('cube', '3D CUBE MASTER', 'Hyper-spin overdrive activated!');
          }}
        />
        <SkillsSection />
        <MissionsSection />
        <SocialLinksSection />
      </main>

      {/* Footer */}
      <footer
        className={`relative z-10 py-6 ${isPersonaMode ? 'pb-24 sm:pb-20' : 'pb-20 sm:pb-10'}`}
        style={{
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 font-mono-hud text-xs sm:px-6">
          <span style={{ color: 'var(--text-muted)' }}>
            © 2026 {PROFILE.name} · {PROFILE.location}
            {foundSecrets.length > 0 && ` · Secrets ${foundSecrets.length}/${TOTAL_SECRETS}`}
          </span>
          <div className="flex items-center gap-4">
            {catsHidden && (
              <button
                type="button"
                onClick={() => {
                  audio.playConfirm();
                  setCatsHidden(false);
                }}
                className="font-bold underline-offset-4 hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                Show Tutong &amp; Shadow
              </button>
            )}
            <a
              href="#status"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('status');
              }}
              className="font-bold underline-offset-4 hover:underline"
              style={{ color: 'var(--text-primary)' }}
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

      {/* Roaming Pixel-Art Cat Companions: Tutong & Shadow (Clean Mode + Persona Mode Cameos!) */}
      <StudioCat
        hidden={catsHidden}
        onHideAll={() => setCatsHidden(true)}
        crownUnlocked={crownUnlocked}
        zoomiesSignal={zoomiesSignal}
        tutongZoomiesSignal={tutongZoomiesSignal}
        shadowZoomiesSignal={shadowZoomiesSignal}
        morganaSignal={morganaSignal}
        onSecretPetMilestone={() => {
          setCrownUnlocked(true);
          unlockSecret(
            'cat-rank',
            'TUTONG & SHADOW (MAX)',
            'Golden crowns unlocked for both Tutong and Shadow!',
          );
        }}
      />

      {/* Secret Interactive Dev Terminal (lazy-loaded when opened) */}
      {terminalOpen && (
        <Suspense fallback={null}>
          <SecretTerminalModal
            open={terminalOpen}
            onClose={() => setTerminalOpen(false)}
            onTriggerCatZoomies={(target = 'both') => {
              if (target === 'tutong') setTutongZoomiesSignal((n) => n + 1);
              else if (target === 'shadow') setShadowZoomiesSignal((n) => n + 1);
              else setZoomiesSignal((n) => n + 1);
            }}
            onGoToContact={() => navigateTo('social')}
          />
        </Suspense>
      )}

      {/* Velvet Switcher (Persona Mode only) */}
      {isPersonaMode && (
        <Suspense fallback={null}>
          <VelvetSwitcher />
        </Suspense>
      )}

      {/* Era Splash Overlay */}
      <ThemeTransitionOverlay />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PortfolioShell />
    </ThemeProvider>
  );
};

export default App;
