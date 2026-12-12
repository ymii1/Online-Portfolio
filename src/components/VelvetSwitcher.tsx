import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Monitor, Sparkles, X } from 'lucide-react';
import { PERSONA_ERAS, PersonaEra, usePersonaTheme } from '../context/ThemeContext';

const THEME_ORDER: PersonaEra[] = ['p3', 'p4', 'p5'];
const DRAWER_WIDTH = 228;

export const VelvetSwitcher: React.FC = () => {
  const { theme, isPersonaMode, setTheme, togglePersonaMode, crtEnabled, toggleCrt, reducedMotion, audio } =
    usePersonaTheme();
  const [open, setOpen] = useState(false);

  // Close sidebar whenever leaving Persona Mode
  useEffect(() => {
    if (!isPersonaMode) {
      setOpen(false);
    }
  }, [isPersonaMode]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        audio.playTick();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, audio]);

  // Clean Mode already has the UI Lab button in the top navbar (desktop & mobile),
  // keeping the viewport bottom completely clear for Tutong & Shadow.
  if (!isPersonaMode) {
    return null;
  }

  const activeEra = PERSONA_ERAS[theme as PersonaEra] ?? PERSONA_ERAS.p5;

  const handleToggle = () => {
    audio.playTick();
    setOpen((prev) => !prev);
  };

  const handleSelectEra = (eraId: PersonaEra) => {
    setTheme(eraId);
    setOpen(false);
  };

  const handleExitPersona = () => {
    setOpen(false);
    togglePersonaMode();
  };

  return (
    <>
      {/* Click-outside scrim when sidebar is open */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="velvet-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.16 }}
            aria-hidden="true"
            onClick={() => {
              audio.playTick();
              setOpen(false);
            }}
            className="fixed inset-0 z-[74]"
            style={{ background: 'var(--modal-backdrop)', opacity: 0.38 }}
          />
        )}
      </AnimatePresence>

      {/* Unified Sliding Right-Edge Persona Sidebar (keeps bottom floor completely clear for Tutong & Shadow) */}
      <motion.aside
        role="region"
        aria-label="Velvet Era Theme Sidebar"
        initial={false}
        animate={{ x: open ? 0 : DRAWER_WIDTH }}
        transition={
          reducedMotion
            ? { duration: 0.08 }
            : { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }
        }
        className="pointer-events-none fixed right-0 top-1/2 z-[75] flex -translate-y-1/2 items-center"
      >
        {/* Docked Side Handle Tab */}
        <button
          type="button"
          onClick={handleToggle}
          onMouseEnter={() => audio.playTick()}
          aria-expanded={open}
          aria-controls="velvet-era-drawer"
          aria-label={open ? 'Close Persona theme sidebar' : 'Open Persona theme sidebar'}
          title={open ? 'Close theme sidebar' : `Switch Persona Era (${activeEra.shortLabel} active)`}
          className="persona-panel pointer-events-auto flex flex-col items-center justify-center gap-1 border-r-0 px-2.5 py-3 cursor-pointer"
          style={{
            clipPath: 'none',
            background: open ? 'var(--bg-surface)' : 'var(--accent-primary)',
            color: open ? 'var(--text-primary)' : 'var(--text-on-accent)',
            borderColor: 'var(--border-sharp)',
          }}
        >
          {open ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          <span className="font-display text-sm leading-none tracking-wider">{activeEra.shortLabel}</span>
          <span className="font-mono-hud text-[9px] font-bold tracking-widest uppercase opacity-90">
            ERA
          </span>
        </button>

        {/* Expandable Drawer Panel */}
        <div
          id="velvet-era-drawer"
          aria-hidden={!open}
          style={{
            width: `${DRAWER_WIDTH}px`,
            background: 'var(--bg-surface)',
            borderColor: 'var(--border-sharp)',
          }}
          className={`persona-panel flex flex-col gap-3 border-r-0 p-3.5 ${
            open ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Drawer Header */}
          <div
            className="flex items-center justify-between border-b pb-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span
              className="font-mono-hud inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
              Velvet Switcher
            </span>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={handleToggle}
              aria-label="Close sidebar"
              className="flex h-6 w-6 items-center justify-center cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Era Selection Buttons */}
          <div className="flex flex-col gap-2" role="group" aria-label="Select Persona Era Theme">
            {THEME_ORDER.map((eraId) => {
              const era = PERSONA_ERAS[eraId];
              const active = theme === eraId;
              return (
                <button
                  key={eraId}
                  type="button"
                  tabIndex={open ? 0 : -1}
                  aria-pressed={active}
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => handleSelectEra(eraId)}
                  className={`persona-btn flex w-full items-center justify-between px-3 py-2.5 text-left cursor-pointer ${
                    active ? 'persona-active-frame' : ''
                  }`}
                  style={{
                    background: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                    color: active ? 'var(--text-on-accent)' : 'var(--text-primary)',
                    borderColor: active ? undefined : 'var(--border-subtle)',
                    borderWidth: active ? undefined : '2px',
                    borderStyle: 'solid',
                  }}
                >
                  <div className="flex flex-col">
                    <span className="font-display text-sm tracking-wider uppercase">
                      {era.shortLabel} · {era.eraName}
                    </span>
                    <span
                      className="font-mono-hud text-[9px] font-semibold tracking-wider uppercase"
                      style={{
                        color: active ? 'var(--text-on-accent)' : 'var(--text-muted)',
                        opacity: active ? 0.9 : 1,
                      }}
                    >
                      {era.subtitle}
                    </span>
                  </div>
                  {active && (
                    <span className="font-mono-hud text-[9px] font-bold uppercase">ON</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* P4 CRT Scanlines Toggle */}
          {theme === 'p4' && (
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={toggleCrt}
              aria-pressed={crtEnabled}
              aria-label="Toggle CRT scanlines"
              className="persona-btn flex w-full items-center justify-between px-3 py-2 font-mono-hud text-[10px] font-bold uppercase cursor-pointer"
              style={{
                background: crtEnabled ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                color: crtEnabled ? 'var(--text-on-accent)' : 'var(--text-primary)',
                border: '2px solid var(--border-sharp)',
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Monitor className="h-3.5 w-3.5" />
                CRT Scanlines
              </span>
              <span>{crtEnabled ? 'ON' : 'OFF'}</span>
            </button>
          )}

          {/* Return to Clean Mode */}
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={handleExitPersona}
            onMouseEnter={() => audio.playTick()}
            className="persona-btn mt-0.5 flex w-full items-center justify-center gap-1.5 px-3 py-2 font-mono-hud text-[10px] font-bold tracking-wider uppercase cursor-pointer"
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '2px solid var(--border-subtle)',
            }}
          >
            <X className="h-3.5 w-3.5" />
            Exit to Clean Mode
          </button>
        </div>
      </motion.aside>
    </>
  );
};
