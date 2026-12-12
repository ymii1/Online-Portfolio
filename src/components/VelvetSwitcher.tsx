import React from 'react';
import { Monitor, Sparkles, X } from 'lucide-react';
import { PERSONA_ERAS, PersonaEra, usePersonaTheme } from '../context/ThemeContext';

const THEME_ORDER: PersonaEra[] = ['p3', 'p4', 'p5'];

export const VelvetSwitcher: React.FC = () => {
  const { theme, isPersonaMode, setTheme, togglePersonaMode, crtEnabled, toggleCrt, audio } =
    usePersonaTheme();

  // In Clean Mode, show floating pill only on mobile (desktop has Persona Mode cleanly in the navbar)
  if (!isPersonaMode) {
    return (
      <div
        role="region"
        aria-label="Optional Persona Theme Switcher"
        className="fixed bottom-4 right-4 z-[70] lg:hidden"
      >
        <button
          type="button"
          onClick={togglePersonaMode}
          className="persona-panel persona-panel-interactive inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold cursor-pointer"
          style={{
            color: 'var(--text-primary)',
          }}
          title="Switch to interactive Persona 3 / 4 / 5 RPG showcase mode"
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>Persona Mode</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Velvet Era Theme Switcher"
      className="persona-panel fixed bottom-4 right-4 z-[70] flex items-center gap-1.5 p-1.5 sm:bottom-6 sm:right-6"
    >
      {/* Quick exit back to Clean Mode (preserves Light/Dark preference) */}
      <button
        type="button"
        onClick={togglePersonaMode}
        title="Return to calm Clean Mode"
        aria-label="Exit Persona Mode to Clean Mode"
        className="persona-btn flex min-h-[38px] items-center gap-1 px-2.5 py-1 font-mono-hud text-[10px] font-bold uppercase cursor-pointer"
        style={{
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: '2px solid var(--border-subtle)',
        }}
      >
        <X className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Clean</span>
      </button>

      <div className="flex items-center gap-1.5" role="group" aria-label="Select Persona Era Theme">
        {THEME_ORDER.map((eraId) => {
          const era = PERSONA_ERAS[eraId];
          const active = theme === eraId;
          return (
            <button
              key={eraId}
              type="button"
              aria-pressed={active}
              title={`${era.shortLabel} — ${era.eraName} (${era.subtitle})`}
              onMouseEnter={() => audio.playTick()}
              onClick={() => setTheme(eraId)}
              className={`persona-btn min-h-[38px] min-w-[40px] px-2.5 py-1 font-display text-sm tracking-wider cursor-pointer ${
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
              {era.shortLabel}
            </button>
          );
        })}
      </div>

      {/* P4 CRT Scanlines Toggle */}
      {theme === 'p4' && (
        <button
          type="button"
          onClick={toggleCrt}
          aria-pressed={crtEnabled}
          aria-label="Toggle CRT scanlines"
          title="Toggle P4 CRT scanlines"
          className="persona-btn flex min-h-[38px] items-center gap-1 px-2.5 py-1 font-mono-hud text-[10px] font-bold cursor-pointer"
          style={{
            background: crtEnabled ? 'var(--accent-primary)' : 'var(--bg-elevated)',
            color: crtEnabled ? 'var(--text-on-accent)' : 'var(--text-primary)',
            border: '2px solid var(--border-sharp)',
          }}
        >
          <Monitor className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">CRT</span>
        </button>
      )}
    </div>
  );
};
