import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';
import { PROFILE } from '../data/profile';
import { PersonaHud } from './PersonaHud';

export interface NavItem {
  id: 'status' | 'skills' | 'missions' | 'social';
  label: string;
  cleanLabel: string;
  keyHint: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'status', label: 'STATUS', cleanLabel: 'About', keyHint: '01' },
  { id: 'skills', label: 'SKILLS', cleanLabel: 'Skills', keyHint: '02' },
  { id: 'missions', label: 'MISSIONS', cleanLabel: 'Projects', keyHint: '03' },
  { id: 'social', label: 'SOCIAL LINKS', cleanLabel: 'Contact', keyHint: '04' },
];

interface CommandNavProps {
  activeSection: NavItem['id'];
  onNavigate: (id: NavItem['id']) => void;
}

export const CommandNav: React.FC<CommandNavProps> = ({ activeSection, onNavigate }) => {
  const { theme, isPersonaMode, isCleanDark, toggleCleanDark, togglePersonaMode, reducedMotion, audio } =
    usePersonaTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const desktopBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mobileBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const idx = NAV_ITEMS.findIndex((item) => item.id === activeSection);
    if (idx >= 0) setFocusedIndex(idx);
  }, [activeSection]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        audio.playTick();
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, audio]);

  const handleMenuKeyDown = (
    e: React.KeyboardEvent,
    index: number,
    refs: React.MutableRefObject<(HTMLButtonElement | null)[]>,
  ) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (index + 1) % NAV_ITEMS.length;
      setFocusedIndex(next);
      refs.current[next]?.focus();
      audio.playTick();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
      setFocusedIndex(prev);
      refs.current[prev]?.focus();
      audio.playTick();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      audio.playConfirm();
      onNavigate(NAV_ITEMS[index].id);
      setDrawerOpen(false);
    }
  };

  const handleSelect = (id: NavItem['id']) => {
    audio.playConfirm();
    onNavigate(id);
    setDrawerOpen(false);
  };

  return (
    <header
      className={`sticky z-50 w-full ${isPersonaMode ? 'top-2' : 'top-0'}`}
      style={{
        background: 'var(--header-bg)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: isPersonaMode ? '2px solid var(--border-sharp)' : '1px solid var(--border-subtle)',
      }}
    >
      <div className="p4-stripe-bar" aria-hidden="true" />
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 ${
          isPersonaMode ? 'pb-3 pt-4' : 'h-16'
        }`}
      >
        {isPersonaMode ? (
          <PersonaHud />
        ) : (
          <a
            href="#status"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('status');
            }}
            className="text-base font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {PROFILE.name}
          </a>
        )}

        {/* Desktop Nav */}
        <nav aria-label={isPersonaMode ? 'Command Menu' : 'Primary Navigation'} className="hidden lg:flex lg:items-center lg:gap-4">
          {isPersonaMode ? (
            <div>
              <ul role="menubar" aria-orientation="horizontal" className="flex items-center gap-2">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} role="none">
                      <button
                        ref={(el) => {
                          desktopBtnRefs.current[idx] = el;
                        }}
                        type="button"
                        role="menuitem"
                        aria-current={isActive ? 'page' : undefined}
                        tabIndex={focusedIndex === idx ? 0 : -1}
                        onMouseEnter={() => audio.playTick()}
                        onFocus={() => setFocusedIndex(idx)}
                        onKeyDown={(e) => handleMenuKeyDown(e, idx, desktopBtnRefs)}
                        onClick={() => handleSelect(item.id)}
                        className={`persona-btn relative flex items-center gap-2 px-4 py-2 font-display text-base tracking-wider uppercase cursor-pointer ${
                          isActive ? 'persona-active-frame' : ''
                        } ${!reducedMotion ? '-skew-x-12 hover:-translate-y-0.5' : ''}`}
                        style={{
                          background: isActive ? 'var(--accent-primary)' : 'var(--surface-panel)',
                          color: isActive ? 'var(--text-on-accent)' : 'var(--text-primary)',
                          borderColor: isActive ? undefined : 'var(--border-subtle)',
                          borderWidth: isActive ? undefined : '2px',
                          borderStyle: 'solid',
                        }}
                      >
                        <span
                          className={`font-mono-hud text-[10px] font-bold opacity-85 ${
                            !reducedMotion ? 'skew-x-12' : ''
                          }`}
                        >
                          {item.keyHint}
                        </span>
                        <span className={!reducedMotion ? 'skew-x-12' : ''}>{item.label}</span>
                        {isActive && theme !== 'p5' && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-1 left-2 right-2 h-[3px]"
                            style={{ background: 'var(--accent-secondary)' }}
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p
                className="font-mono-hud mt-1 text-right text-[10px] tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                USE ← / → ARROWS + ENTER
              </p>
            </div>
          ) : (
            <>
              <ul role="menubar" aria-orientation="horizontal" className="flex items-center gap-1">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} role="none">
                      <button
                        ref={(el) => {
                          desktopBtnRefs.current[idx] = el;
                        }}
                        type="button"
                        role="menuitem"
                        aria-current={isActive ? 'page' : undefined}
                        tabIndex={focusedIndex === idx ? 0 : -1}
                        onFocus={() => setFocusedIndex(idx)}
                        onKeyDown={(e) => handleMenuKeyDown(e, idx, desktopBtnRefs)}
                        onClick={() => handleSelect(item.id)}
                        className="rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer"
                        style={{
                          background: isActive ? 'var(--bg-elevated)' : 'transparent',
                          color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                        }}
                      >
                        {item.cleanLabel}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={audio.toggleMute}
                aria-label={audio.muted ? 'Enable UI sound effects' : 'Mute UI sound effects'}
                aria-pressed={!audio.muted}
                title={audio.muted ? 'SFX Off — Click to enable subtle UI sounds' : 'SFX On — Click to mute'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer"
                style={{
                  background: audio.muted ? 'var(--bg-surface)' : 'var(--bg-elevated)',
                  color: audio.muted ? 'var(--text-muted)' : 'var(--accent-primary)',
                  borderColor: audio.muted ? 'var(--border-subtle)' : 'var(--accent-primary)',
                }}
              >
                {audio.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  audio.playTick();
                  toggleCleanDark();
                }}
                aria-label={isCleanDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={isCleanDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {isCleanDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={togglePersonaMode}
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
                title="Open interactive Persona 3 / 4 / 5 UI Engineering Showcase"
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
                UI Lab · Persona
              </button>
            </>
          )}
        </nav>

        {/* Mobile Controls (UI Lab + SFX + Clean Dark Toggle + Drawer Trigger) */}
        <div className="flex items-center gap-1.5 lg:hidden">
          {!isPersonaMode && (
            <>
              <button
                type="button"
                onClick={togglePersonaMode}
                aria-label="Open Persona 3 / 4 / 5 UI Lab Mode"
                className="persona-btn inline-flex h-9 items-center gap-1 px-2.5 text-xs font-semibold cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--border-subtle)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <span>UI Lab</span>
              </button>
              <button
                type="button"
                onClick={audio.toggleMute}
                aria-label={audio.muted ? 'Enable UI sound effects' : 'Mute UI sound effects'}
                aria-pressed={!audio.muted}
                className="persona-btn flex h-9 w-9 items-center justify-center cursor-pointer"
                style={{
                  background: audio.muted ? 'var(--bg-surface)' : 'var(--bg-elevated)',
                  color: audio.muted ? 'var(--text-muted)' : 'var(--accent-primary)',
                  border: `1.5px solid ${audio.muted ? 'var(--border-subtle)' : 'var(--accent-primary)'}`,
                }}
              >
                {audio.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  audio.playTick();
                  toggleCleanDark();
                }}
                aria-label={isCleanDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="persona-btn flex h-9 w-9 items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--border-subtle)',
                }}
              >
                {isCleanDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              audio.playTick();
              setDrawerOpen((prev) => !prev);
            }}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            className="persona-btn flex h-9 w-9 items-center justify-center cursor-pointer"
            style={{
              background: isPersonaMode ? 'var(--accent-primary)' : 'var(--bg-surface)',
              color: isPersonaMode ? 'var(--text-on-accent)' : 'var(--text-primary)',
              border: `1.5px solid ${isPersonaMode ? 'var(--border-sharp)' : 'var(--border-subtle)'}`,
            }}
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="lg:hidden px-4 pb-5 pt-3"
            style={{
              background: 'var(--bg-surface)',
              borderTop: '1px solid var(--border-subtle)',
              borderBottom: isPersonaMode ? '4px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
            }}
          >
            <nav aria-label="Mobile Navigation">
              <ul role="menu" className="flex flex-col gap-2">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} role="none">
                      <button
                        ref={(el) => {
                          mobileBtnRefs.current[idx] = el;
                        }}
                        type="button"
                        role="menuitem"
                        onKeyDown={(e) => handleMenuKeyDown(e, idx, mobileBtnRefs)}
                        onClick={() => handleSelect(item.id)}
                        className={`persona-btn flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left cursor-pointer ${
                          isPersonaMode ? 'font-display text-xl tracking-wider' : 'text-sm font-semibold'
                        }`}
                        style={{
                          background: isActive ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                          color: isActive ? 'var(--text-on-accent)' : 'var(--text-primary)',
                          border: isPersonaMode ? '2px solid var(--border-sharp)' : '1px solid var(--border-subtle)',
                        }}
                      >
                        <span>{isPersonaMode ? item.label : item.cleanLabel}</span>
                        {isPersonaMode && (
                          <span className="font-mono-hud text-xs font-bold opacity-85">
                            {item.keyHint}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    togglePersonaMode();
                  }}
                  className="persona-btn flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold cursor-pointer"
                  style={{
                    background: isPersonaMode ? 'var(--bg-elevated)' : 'var(--accent-primary)',
                    color: isPersonaMode ? 'var(--text-primary)' : 'var(--text-on-accent)',
                    border: isPersonaMode ? '2px solid var(--border-sharp)' : '1px solid var(--accent-primary)',
                  }}
                >
                  <Sparkles className="h-4 w-4" />
                  {isPersonaMode ? '← Return to Clean Portfolio' : 'Launch UI Lab · Persona Mode'}
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
