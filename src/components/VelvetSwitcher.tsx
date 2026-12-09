import React from 'react';
import { Monitor, Volume2, VolumeX } from 'lucide-react';
import { PERSONA_ERAS, PersonaTheme, usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';

const THEME_ORDER: PersonaTheme[] = ['p3', 'p4', 'p5'];

export const VelvetSwitcher: React.FC = () => {
  const { theme, setTheme, crtEnabled, toggleCrt, sfxEnabled, toggleSfx } = usePersonaTheme();

  return (
    <div
      role="region"
      aria-label="Velvet Theme and Audio Switcher"
      className="fixed bottom-4 right-4 z-[70] flex items-center gap-1.5 p-1.5 sm:bottom-6 sm:right-6"
      style={{
        background: 'var(--bg-surface)',
        border: '2px solid var(--border-strong)',
        boxShadow: 'var(--shadow-card)',
        backdropFilter: 'blur(var(--glass-blur))',
        WebkitBackdropFilter: 'blur(var(--glass-blur))',
      }}
    >
      <span
        className="font-mono-hud hidden sm:inline-block px-2 text-[10px] font-bold tracking-widest uppercase"
        style={{ color: 'var(--text-muted)' }}
      >
        VELVET
      </span>

      <div className="flex items-center gap-1" role="group" aria-label="Select Persona Era Theme">
        {THEME_ORDER.map((eraId) => {
          const era = PERSONA_ERAS[eraId];
          const active = theme === eraId;
          return (
            <button
              key={eraId}
              type="button"
              aria-pressed={active}
              title={`${era.shortLabel} — ${era.eraName} (${era.subtitle})`}
              onMouseEnter={() => sfx.play('tick')}
              onClick={() => setTheme(eraId)}
              className="persona-btn min-h-[38px] min-w-[40px] px-2.5 py-1 font-display text-sm tracking-wider cursor-pointer"
              style={{
                background: active ? 'var(--accent)' : 'var(--bg-elevated)',
                color: active ? 'var(--text-on-accent)' : 'var(--text-primary)',
                border: `2px solid ${active ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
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
          className="persona-btn flex min-h-[38px] items-center gap-1 px-2 py-1 font-mono-hud text-[10px] font-bold cursor-pointer"
          style={{
            background: crtEnabled ? 'var(--accent)' : 'var(--bg-elevated)',
            color: crtEnabled ? 'var(--text-on-accent)' : 'var(--text-primary)',
            border: '2px solid var(--border-strong)',
          }}
        >
          <Monitor className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">CRT</span>
        </button>
      )}

      {/* Web Audio SFX Toggle (Muted by Default) */}
      <button
        type="button"
        onClick={toggleSfx}
        aria-pressed={sfxEnabled}
        aria-label={sfxEnabled ? 'Mute UI sound effects' : 'Enable UI sound effects'}
        title={sfxEnabled ? 'Mute RPG SFX' : 'Enable RPG SFX (Web Audio)'}
        className="persona-btn flex min-h-[38px] min-w-[38px] items-center justify-center px-2 py-1 cursor-pointer"
        style={{
          background: sfxEnabled ? 'var(--accent)' : 'var(--bg-elevated)',
          color: sfxEnabled ? 'var(--text-on-accent)' : 'var(--text-primary)',
          border: '2px solid var(--border-subtle)',
        }}
      >
        {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
    </div>
  );
};
