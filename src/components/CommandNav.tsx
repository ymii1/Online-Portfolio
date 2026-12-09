import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';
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
  const { theme, reducedMotion } = usePersonaTheme();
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
        sfx.play('cancel');
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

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
      sfx.play('tick');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
      setFocusedIndex(prev);
      refs.current[prev]?.focus();
      sfx.play('tick');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      sfx.play('confirm');
      onNavigate(NAV_ITEMS[index].id);
      setDrawerOpen(false);
    }
  };

  const handleSelect = (id: NavItem['id']) => {
    sfx.play('confirm');
    onNavigate(id);
    setDrawerOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        background:
          theme === 'p3'
            ? 'rgba(5, 11, 24, 0.85)'
            : theme === 'p4'
              ? 'rgba(255, 230, 0, 0.94)'
              : 'rgba(13, 13, 13, 0.92)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '2px solid var(--border-subtle)',
      }}
    >
      <div className="p4-stripe-bar" aria-hidden="true" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <PersonaHud />

        {/* Desktop Command Menu */}
        <nav aria-label="Command Menu" className="hidden lg:block">
          <ul
            role="menubar"
            aria-orientation="horizontal"
            className="flex items-center gap-2"
          >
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
                    onMouseEnter={() => sfx.play('tick')}
                    onFocus={() => setFocusedIndex(idx)}
                    onKeyDown={(e) => handleMenuKeyDown(e, idx, desktopBtnRefs)}
                    onClick={() => handleSelect(item.id)}
                    className="persona-btn group relative flex items-center gap-2 px-4 py-2 text-base font-display tracking-wider uppercase cursor-pointer"
                    style={{
                      background: isActive ? 'var(--accent)' : 'var(--bg-surface)',
                      color: isActive ? 'var(--text-on-accent)' : 'var(--text-primary)',
                      border: `2px solid ${isActive ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                      transform:
                        !reducedMotion && theme === 'p5'
                          ? isActive
                            ? 'skewX(-10deg) translateY(-2px)'
                            : 'skewX(-8deg)'
                          : !reducedMotion && theme === 'p3'
                            ? 'skewX(-6deg)'
                            : 'none',
                    }}
                  >
                    <span
                      className="font-mono-hud text-[10px] font-bold opacity-80"
                      style={{
                        transform:
                          !reducedMotion && theme !== 'p4' ? 'skewX(8deg)' : 'none',
                      }}
                    >
                      {item.keyHint}
                    </span>
                    <span
                      className="relative"
                      style={{
                        transform:
                          !reducedMotion && theme !== 'p4' ? 'skewX(8deg)' : 'none',
                      }}
                    >
                      {item.label}
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 left-2 right-2 h-[3px]"
                        style={{ background: 'var(--accent-alt)' }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p
            className="font-mono-hud mt-1 text-right text-[10px] tracking-wider opacity-75"
            style={{ color: 'var(--text-muted)' }}
          >
            USE ← / → ARROWS + ENTER
          </p>
        </nav>

        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => {
            sfx.play(drawerOpen ? 'cancel' : 'modal');
            setDrawerOpen((prev) => !prev);
          }}
          aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={drawerOpen}
          className="persona-btn flex h-11 w-11 items-center justify-center lg:hidden cursor-pointer"
          style={{
            background: 'var(--accent)',
            color: 'var(--text-on-accent)',
            border: '2px solid var(--border-strong)',
          }}
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Persona Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden px-4 pb-5 pt-2"
            style={{
              background: 'var(--bg-surface)',
              borderTop: '2px solid var(--border-strong)',
              borderBottom: '3px solid var(--accent)',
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
                        className="persona-btn flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left font-display text-xl tracking-wider cursor-pointer"
                        style={{
                          background: isActive ? 'var(--accent)' : 'var(--bg-elevated)',
                          color: isActive ? 'var(--text-on-accent)' : 'var(--text-primary)',
                          border: `2px solid ${isActive ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono-hud text-xs font-bold opacity-80">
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
