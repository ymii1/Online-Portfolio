import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';
import { PersonaHud } from './PersonaHud';

export interface NavItem {
  id: 'status' | 'skills' | 'missions' | 'social';
  label: string;
  keyHint: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'status', label: 'STATUS', keyHint: '01' },
  { id: 'skills', label: 'SKILLS', keyHint: '02' },
  { id: 'missions', label: 'MISSIONS', keyHint: '03' },
  { id: 'social', label: 'SOCIAL LINKS', keyHint: '04' },
];

interface CommandNavProps {
  activeSection: NavItem['id'];
  onNavigate: (id: NavItem['id']) => void;
}

export const CommandNav: React.FC<CommandNavProps> = ({ activeSection, onNavigate }) => {
  const { theme, reducedMotion, audio } = usePersonaTheme();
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
      className="sticky top-2 z-50 w-full"
      style={{
        background: 'var(--header-bg)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '2px solid var(--border-sharp)',
      }}
    >
      <div className="p4-stripe-bar" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pb-3 pt-4 sm:px-6">
        <PersonaHud />

        {/* Desktop Command Menu */}
        <nav aria-label="Command Menu" className="hidden lg:block">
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
        </nav>

        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => {
            audio.playTick();
            setDrawerOpen((prev) => !prev);
          }}
          aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={drawerOpen}
          className="persona-btn flex h-11 w-11 items-center justify-center lg:hidden cursor-pointer"
          style={{
            background: 'var(--accent-primary)',
            color: 'var(--text-on-accent)',
            border: '2px solid var(--border-sharp)',
          }}
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Persona Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.16 }}
            className="lg:hidden px-4 pb-5 pt-3"
            style={{
              background: 'var(--bg-surface)',
              borderTop: '2px solid var(--border-sharp)',
              borderBottom: '4px solid var(--accent-primary)',
            }}
          >
            <nav aria-label="Mobile Command Menu">
              <ul role="menu" className="flex flex-col gap-2.5">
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
                        className={`persona-btn flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left font-display text-xl tracking-wider cursor-pointer ${
                          isActive ? 'persona-active-frame' : ''
                        }`}
                        style={{
                          background: isActive ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                          color: isActive ? 'var(--text-on-accent)' : 'var(--text-primary)',
                          borderColor: isActive ? undefined : 'var(--border-subtle)',
                          borderWidth: isActive ? undefined : '2px',
                          borderStyle: 'solid',
                        }}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono-hud text-xs font-bold opacity-85">
                          {item.keyHint}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
