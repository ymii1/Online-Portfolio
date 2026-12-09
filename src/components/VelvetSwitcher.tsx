import React from 'react';
import { Monitor } from 'lucide-react';
import { PERSONA_ERAS, PersonaTheme, usePersonaTheme } from '../context/ThemeContext';

const THEME_ORDER: PersonaTheme[] = ['p3', 'p4', 'p5'];

export const VelvetSwitcher: React.FC = () => {
  const { theme, setTheme, crtEnabled, toggleCrt, audio } = usePersonaTheme();

  return (
    <div
      role="region"
      aria-label="Velvet Era Theme Switcher"
      className="persona-panel fixed bottom-4 right-4 z-[70] flex items-center gap-1.5 p-1.5 sm:bottom-6 sm:right-6"
    >
      <span
        className="font-mono-hud hidden sm:inline-block px-2 text-[10px] font-bold tracking-widest uppercase"
        style={{ color: 'var(--text-muted)' }}
      >
        VELVET
      </span>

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
              className={`persona-btn min-h-[38px] min-w-[42px] px-2.5 py-1 font-display text-sm tracking-wider cursor-pointer ${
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
