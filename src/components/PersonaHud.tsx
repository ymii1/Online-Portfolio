import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

interface MoonInfo {
  phaseRatio: number;
  label: string;
}

function getMoonPhase(date: Date): MoonInfo {
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - knownNewMoon) / 86_400_000;
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const ratio = phase / synodicMonth;

  if (ratio < 0.0625 || ratio >= 0.9375) return { phaseRatio: ratio, label: 'NEW MOON' };
  if (ratio < 0.1875) return { phaseRatio: ratio, label: 'WAXING CRESCENT' };
  if (ratio < 0.3125) return { phaseRatio: ratio, label: 'HALF MOON' };
  if (ratio < 0.4375) return { phaseRatio: ratio, label: 'WAXING GIBBOUS' };
  if (ratio < 0.5625) return { phaseRatio: ratio, label: 'FULL MOON' };
  if (ratio < 0.6875) return { phaseRatio: ratio, label: 'WANING GIBBOUS' };
  if (ratio < 0.8125) return { phaseRatio: ratio, label: 'LAST QUARTER' };
  return { phaseRatio: ratio, label: 'WANING CRESCENT' };
}

function getTimeOfDay(date: Date): string {
  const hour = date.getHours();
  if (hour >= 0 && hour < 5) return 'DARK HOUR';
  if (hour >= 5 && hour < 12) return 'MORNING';
  if (hour >= 12 && hour < 17) return 'AFTERNOON';
  return 'EVENING';
}

const MoonPhaseIcon: React.FC<{ ratio: number }> = ({ ratio }) => {
  const isWaxing = ratio <= 0.5;
  const illumination = isWaxing ? ratio * 2 : (1 - ratio) * 2;
  const shadowOffset = (illumination - 0.5) * 18;

  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <defs>
        <mask id="persona-moon-mask">
          <rect width="24" height="24" fill="black" />
          <circle cx="12" cy="12" r="9" fill="white" />
          {illumination < 0.94 && (
            <circle
              cx={isWaxing ? 12 - shadowOffset - 3 : 12 + shadowOffset + 3}
              cy="12"
              r="8.4"
              fill="black"
            />
          )}
        </mask>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill="none"
        stroke="var(--border-sharp)"
        strokeWidth="1.5"
      />
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="var(--accent-primary)"
        mask="url(#persona-moon-mask)"
      />
    </svg>
  );
};

export const PersonaHud: React.FC = () => {
  const { eraMeta, audio } = usePersonaTheme();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const timeOfDay = getTimeOfDay(now);
  const eraSubtitle =
    timeOfDay === eraMeta.eraName ? eraMeta.subtitle.toUpperCase() : eraMeta.eraName;
  const moon = getMoonPhase(now);

  return (
    <aside aria-label="Live Date, Moon Phase, and Audio HUD" className="flex items-center gap-2 select-none">
      <div className="persona-panel flex items-center gap-3 px-3 py-2">
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1.5">
            <span
              className="font-display text-2xl sm:text-3xl leading-none tracking-wide"
              style={{ color: 'var(--text-primary)' }}
            >
              {month}/{day}
            </span>
            <span className="persona-badge px-1.5 py-0.5 text-[10px]">
              <span>{weekday}</span>
            </span>
          </div>
          <div
            className="font-mono-hud mt-1 flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>{timeOfDay}</span>
            <span aria-hidden="true">·</span>
            <span>{eraSubtitle}</span>
          </div>
        </div>

        <div
          className="h-9 w-[1.5px] shrink-0"
          style={{ background: 'var(--border-subtle)' }}
          aria-hidden="true"
        />

        <div className="flex items-center gap-2" title={`Lunar Phase: ${moon.label}`}>
          <MoonPhaseIcon ratio={moon.phaseRatio} />
          <div className="hidden sm:flex flex-col leading-tight">
            <span
              className="font-mono-hud text-[9px] uppercase tracking-widest"
              style={{ color: 'var(--text-muted)' }}
            >
              LUNAR
            </span>
            <span
              className="font-mono-hud text-[10px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {moon.label}
            </span>
          </div>
        </div>

        <div
          className="h-9 w-[1.5px] shrink-0"
          style={{ background: 'var(--border-subtle)' }}
          aria-hidden="true"
        />

        {/* Web Audio SFX Toggle directly inside HUD */}
        <button
          type="button"
          onClick={audio.toggleMute}
          aria-pressed={!audio.muted}
          aria-label={audio.muted ? 'Enable UI sound effects' : 'Mute UI sound effects'}
          title={audio.muted ? 'Unmute RPG SFX (Web Audio)' : 'Mute RPG SFX'}
          className="persona-btn flex h-9 min-w-[36px] items-center justify-center gap-1.5 px-2 font-mono-hud text-[10px] font-bold uppercase cursor-pointer"
          style={{
            background: !audio.muted ? 'var(--accent-primary)' : 'var(--bg-elevated)',
            color: !audio.muted ? 'var(--text-on-accent)' : 'var(--text-primary)',
            border: '2px solid var(--border-sharp)',
          }}
        >
          {audio.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span className="hidden md:inline">{audio.muted ? 'SFX OFF' : 'SFX ON'}</span>
        </button>
      </div>
    </aside>
  );
};
