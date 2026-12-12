import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Disc3, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { PersonaTheme, usePersonaTheme } from '../context/ThemeContext';
import { ERA_TRACKS, TRACK_ORDER } from '../data/tracks';

const WaveformSvg: React.FC<{ active: boolean; reducedMotion: boolean }> = ({
  active,
  reducedMotion,
}) => {
  const heights = active ? [6, 14, 10, 16, 8] : [4, 4, 4, 4, 4];
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true" className="shrink-0">
      {heights.map((h, i) => (
        <rect
          key={i}
          x={i * 5}
          y={18 - h}
          width="3"
          height={h}
          style={{
            fill: active ? 'var(--accent-primary)' : 'var(--text-muted)',
            transition: reducedMotion ? 'none' : 'height 200ms ease, y 200ms ease',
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

function resolveTrackUrl(rawSrc: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${rawSrc.replace(/^\//, '')}`;
}

export const Mp3PlayerHUD: React.FC = () => {
  const { theme, reducedMotion, audio: sfx } = usePersonaTheme();
  const initialEra: PersonaTheme =
    theme === 'p3' || theme === 'p4' || theme === 'p5' ? theme : 'p5';
  const [trackId, setTrackId] = useState<PersonaTheme>(initialEra);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.35);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [missingFile, setMissingFile] = useState<boolean>(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const loadedSrcRef = useRef<string>('');

  const currentTrack = ERA_TRACKS[trackId];

  // Single managed HTMLAudioElement (loop = true, paused by default)
  useEffect(() => {
    const el = new Audio();
    el.loop = true;
    el.preload = 'none';
    el.volume = 0.35;

    const handleError = () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
      setMissingFile(true);
    };

    const handlePlaying = () => {
      setMissingFile(false);
      isPlayingRef.current = true;
      setIsPlaying(true);
    };

    const handlePause = () => {
      isPlayingRef.current = false;
      setIsPlaying(false);
    };

    el.addEventListener('error', handleError);
    el.addEventListener('playing', handlePlaying);
    el.addEventListener('pause', handlePause);
    audioElRef.current = el;

    return () => {
      el.pause();
      el.removeEventListener('error', handleError);
      el.removeEventListener('playing', handlePlaying);
      el.removeEventListener('pause', handlePause);
      el.removeAttribute('src');
      audioElRef.current = null;
    };
  }, []);

  // Sync volume & mute to managed HTMLAudioElement
  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;
    el.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const loadAndPlayTrack = useCallback(async (nextId: PersonaTheme) => {
    const el = audioElRef.current;
    if (!el) return;
    const url = resolveTrackUrl(ERA_TRACKS[nextId].src);

    setMissingFile(false);
    if (loadedSrcRef.current !== url) {
      el.src = url;
      loadedSrcRef.current = url;
      el.load();
    }

    try {
      await el.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
    } catch {
      // Missing/unplayable file or blocked playback — show HUD notice cleanly, zero console errors
      isPlayingRef.current = false;
      setIsPlaying(false);
      setMissingFile(true);
    }
  }, []);

  // Automatically sync track to active Persona theme; smoothly continue if currently playing
  useEffect(() => {
    if (theme !== 'p3' && theme !== 'p4' && theme !== 'p5') return;
    setTrackId(theme);
    setMissingFile(false);
    if (isPlayingRef.current) {
      void loadAndPlayTrack(theme);
    } else if (audioElRef.current) {
      loadedSrcRef.current = '';
    }
  }, [theme, loadAndPlayTrack]);

  const handleTogglePlay = async () => {
    const el = audioElRef.current;
    if (!el) return;

    if (isPlaying) {
      el.pause();
      isPlayingRef.current = false;
      setIsPlaying(false);
      sfx.playTick();
      return;
    }

    sfx.playConfirm();
    await loadAndPlayTrack(trackId);
  };

  const handleCycleTrack = (dir: -1 | 1) => {
    sfx.playTick();
    const idx = TRACK_ORDER.indexOf(trackId);
    const nextId = TRACK_ORDER[(idx + dir + TRACK_ORDER.length) % TRACK_ORDER.length];
    setTrackId(nextId);
    setMissingFile(false);

    if (isPlayingRef.current) {
      void loadAndPlayTrack(nextId);
    } else {
      loadedSrcRef.current = '';
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = parseFloat(e.target.value);
    setVolume(next);
    if (next > 0 && isMuted) setIsMuted(false);
  };

  const tickerText = `NOW PLAYING // ${currentTrack.title} — ${currentTrack.artist}`;

  return (
    <aside
      aria-label="Protagonist MP3 Player Mini-HUD"
      className="persona-panel fixed bottom-4 left-4 z-[70] flex items-center gap-2 p-1.5 sm:bottom-6 sm:left-6"
    >
      {/* Vintage Disc Indicator */}
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center border-2"
        style={{
          background: isPlaying ? 'var(--accent-primary)' : 'var(--bg-elevated)',
          color: isPlaying ? 'var(--text-on-accent)' : 'var(--text-primary)',
          borderColor: 'var(--border-sharp)',
        }}
      >
        <Disc3
          className={`h-4 w-4 ${isPlaying && !reducedMotion ? 'animate-spin' : ''}`}
          style={{ animationDuration: '4s' }}
        />
      </div>

      {/* Track Ticker + Missing File Guardrail */}
      <div className="hidden md:flex flex-col justify-center w-48 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <span
            className="font-mono-hud text-[9px] font-bold tracking-widest uppercase truncate"
            style={{ color: missingFile ? 'var(--text-highlight)' : 'var(--text-muted)' }}
          >
            {missingFile
              ? 'NO MP3 FOUND (/public/audio/)'
              : `MP3 // ${isPlaying ? 'PLAYING' : 'PAUSED'}`}
          </span>
          <WaveformSvg active={isPlaying && !missingFile} reducedMotion={reducedMotion} />
        </div>
        <div className="mt-0.5 overflow-hidden">
          <div
            className={`mp3-ticker-track font-mono-hud text-[10px] font-bold uppercase ${
              !isPlaying || missingFile ? 'mp3-ticker-paused' : ''
            }`}
            style={{ color: 'var(--text-primary)' }}
          >
            <span className="pr-8">{tickerText}</span>
            <span className="pr-8" aria-hidden="true">
              {tickerText}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile compact missing-file notice */}
      {missingFile && (
        <span
          className="font-mono-hud md:hidden text-[9px] font-bold uppercase max-w-[110px] leading-tight"
          style={{ color: 'var(--text-highlight)' }}
        >
          NO MP3 FOUND (/public/audio/)
        </span>
      )}

      {/* Prev / Play-Pause / Next Transport */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleCycleTrack(-1)}
          aria-label="Previous track"
          title="Previous track"
          className="persona-btn hidden sm:flex h-9 w-8 items-center justify-center cursor-pointer"
          style={{
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '2px solid var(--border-subtle)',
          }}
        >
          <SkipBack className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => void handleTogglePlay()}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Pause MP3 track' : 'Play MP3 track'}
          title={isPlaying ? 'Pause MP3' : `Play ${currentTrack.title}`}
          className="persona-btn flex h-9 min-w-[36px] items-center justify-center px-2 cursor-pointer"
          style={{
            background: isPlaying ? 'var(--accent-primary)' : 'var(--bg-elevated)',
            color: isPlaying ? 'var(--text-on-accent)' : 'var(--text-primary)',
            border: '2px solid var(--border-sharp)',
          }}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => handleCycleTrack(1)}
          aria-label="Next track"
          title="Next track"
          className="persona-btn hidden sm:flex h-9 w-8 items-center justify-center cursor-pointer"
          style={{
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '2px solid var(--border-subtle)',
          }}
        >
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Compact Volume Mute + Slider */}
      <div className="hidden lg:flex items-center gap-1.5 pl-1" style={{ borderLeft: '1px solid var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => {
            sfx.playTick();
            setIsMuted((prev) => !prev);
          }}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute MP3 player' : 'Mute MP3 player'}
          className="flex h-7 w-7 items-center justify-center cursor-pointer"
          style={{ color: 'var(--text-primary)' }}
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          aria-label="MP3 volume"
          className="h-1.5 w-14 cursor-pointer accent-[var(--accent-primary)]"
        />
      </div>
    </aside>
  );
};
