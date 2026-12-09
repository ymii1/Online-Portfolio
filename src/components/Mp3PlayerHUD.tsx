import React from 'react';
import { Disc3, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { usePersonaTheme } from '../context/ThemeContext';

const WaveformSvg: React.FC<{ active: boolean; reducedMotion: boolean }> = ({
  active,
  reducedMotion,
}) => {
  const heights = active ? [6, 14, 10, 16, 8] : [4, 4, 4, 4, 4];
  return (
    <svg
      width="24"
      height="18"
      viewBox="0 0 24 18"
      aria-hidden="true"
      className="shrink-0"
    >
      {heights.map((h, i) => (
        <rect
          key={i}
          x={i * 5}
          y={18 - h}
          width="3"
          height={h}
          style={{
            fill: active ? 'var(--accent-primary)' : 'var(--text-muted)',
            transition: reducedMotion ? 'none' : 'height 220ms ease, y 220ms ease',
          }}
        >
          {active && !reducedMotion && (
            <animate
              attributeName="height"
              values={`${Math.max(4, h - 5)};${Math.min(18, h + 4)};${Math.max(4, h - 5)}`}
              dur={`${0.55 + i * 0.11}s`}
              repeatCount="indefinite"
            />
          )}
          {active && !reducedMotion && (
            <animate
              attributeName="y"
              values={`${18 - Math.max(4, h - 5)};${18 - Math.min(18, h + 4)};${18 - Math.max(4, h - 5)}`}
              dur={`${0.55 + i * 0.11}s`}
              repeatCount="indefinite"
            />
          )}
        </rect>
      ))}
    </svg>
  );
};

export const Mp3PlayerHUD: React.FC = () => {
  const { eraMeta, audio, reducedMotion } = usePersonaTheme();
  const isLive = audio.isPlaying && !audio.muted;

  return (
    <aside
      aria-label="Protagonist MP3 Player Mini-HUD"
      className="persona-panel fixed bottom-4 left-4 z-[70] flex items-center gap-2 p-1.5 sm:bottom-6 sm:left-6"
    >
      {/* Vintage MP3 Disc Badge */}
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center border-2"
        style={{
          background: isLive ? 'var(--accent-primary)' : 'var(--bg-elevated)',
          color: isLive ? 'var(--text-on-accent)' : 'var(--text-primary)',
          borderColor: 'var(--border-sharp)',
        }}
      >
        <Disc3
          className={`h-4 w-4 ${isLive && !reducedMotion ? 'animate-spin' : ''}`}
          style={{ animationDuration: '4s' }}
        />
      </div>

      {/* Rotating Track Ticker + Waveform (hidden on ultra-narrow screens to avoid Velvet Switcher overlap) */}
      <div className="hidden md:flex flex-col justify-center w-44 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-mono-hud text-[9px] font-bold tracking-widest uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            MP3 // {isLive ? 'PLAYING' : 'PAUSED'}
          </span>
          <WaveformSvg active={isLive} reducedMotion={reducedMotion} />
        </div>
        <div className="mt-0.5 overflow-hidden">
          <div
            className={`mp3-ticker-track font-mono-hud text-[10px] font-bold uppercase ${
              !isLive ? 'mp3-ticker-paused' : ''
            }`}
            style={{ color: 'var(--text-primary)' }}
          >
            <span className="pr-8">{eraMeta.trackTitle}</span>
            <span className="pr-8" aria-hidden="true">
              {eraMeta.trackTitle}
            </span>
          </div>
        </div>
      </div>

      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={audio.toggleMusic}
        aria-pressed={isLive}
        aria-label={isLive ? 'Pause lo-fi soundtrack' : 'Play lo-fi soundtrack'}
        title={isLive ? 'Pause Lo-Fi Loop' : 'Play Lo-Fi Loop'}
        className="persona-btn flex h-9 min-w-[36px] items-center justify-center px-2 cursor-pointer"
        style={{
          background: isLive ? 'var(--accent-primary)' : 'var(--bg-elevated)',
          color: isLive ? 'var(--text-on-accent)' : 'var(--text-primary)',
          border: '2px solid var(--border-sharp)',
        }}
      >
        {isLive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>

      {/* Mute / Unmute Button */}
      <button
        type="button"
        onClick={audio.toggleMute}
        aria-pressed={!audio.muted}
        aria-label={audio.muted ? 'Unmute MP3 audio' : 'Mute MP3 audio'}
        title={audio.muted ? 'Unmute Audio' : 'Mute Audio'}
        className="persona-btn flex h-9 min-w-[36px] items-center justify-center px-2 cursor-pointer"
        style={{
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: '2px solid var(--border-subtle)',
        }}
      >
        {audio.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </aside>
  );
};
