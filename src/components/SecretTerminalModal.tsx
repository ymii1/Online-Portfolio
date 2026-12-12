import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Terminal, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { usePersonaTheme } from '../context/ThemeContext';

interface SecretTerminalModalProps {
  open: boolean;
  onClose: () => void;
  onTriggerCatZoomies: (target?: 'both' | 'tutong' | 'shadow') => void;
  onGoToContact: () => void;
}

interface LogLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent';
  text: string;
}

const INITIAL_LOGS: LogLine[] = [
  { id: 1, kind: 'accent', text: 'ALCAEUS_OS v3.0 — SECRET DEVELOPER CONSOLE UNLOCKED' },
  { id: 2, kind: 'out', text: 'Type "help" to list commands. Press ESC to exit.' },
];

export const SecretTerminalModal: React.FC<SecretTerminalModalProps> = ({
  open,
  onClose,
  onTriggerCatZoomies,
  onGoToContact,
}) => {
  const { togglePersonaMode, isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [logs, setLogs] = useState<LogLine[]>(INITIAL_LOGS);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lineIdRef = useRef<number>(10);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  if (typeof document === 'undefined') return null;

  const pushLines = (entries: Omit<LogLine, 'id'>[]) => {
    setLogs((prev) => [
      ...prev,
      ...entries.map((entry) => ({ ...entry, id: ++lineIdRef.current })),
    ]);
  };

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    setInput('');

    const cmd = raw.toLowerCase();
    audio.playTick();

    if (cmd === 'clear') {
      setLogs(INITIAL_LOGS);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      onClose();
      return;
    }

    const out: Omit<LogLine, 'id'>[] = [{ kind: 'cmd', text: `visitor@alcaeus:~$ ${raw}` }];

    if (cmd === 'help') {
      out.push(
        { kind: 'out', text: 'Available commands:' },
        { kind: 'out', text: '  whoami   — Developer overview & availability' },
        { kind: 'out', text: '  skills   — Core backend & frontend stack' },
        { kind: 'out', text: '  projects — List shipped portfolio builds' },
        { kind: 'out', text: '  tutong   — Give Tutong one-brain-cell zoomies' },
        { kind: 'out', text: '  shadow   — Give Shadow a catnip treat' },
        { kind: 'out', text: '  catnip   — Deploy catnip for both Tutong & Shadow' },
        { kind: 'out', text: '  persona  — Toggle Persona 3/4/5 RPG Mode' },
        { kind: 'out', text: '  hire     — Jump straight to the project brief form' },
        { kind: 'out', text: '  clear    — Reset terminal output' },
      );
    } else if (cmd === 'whoami') {
      out.push(
        { kind: 'accent', text: `${PROFILE.name} — ${PROFILE.title}` },
        { kind: 'out', text: `${PROFILE.location} · ${PROFILE.availability}` },
        { kind: 'out', text: PROFILE.bio },
      );
    } else if (cmd === 'skills') {
      out.push({
        kind: 'out',
        text: PROFILE.skills.map((s) => `${s.name} (LV.${s.level})`).join(' · '),
      });
    } else if (cmd === 'projects') {
      PROJECTS.forEach((p, idx) => {
        out.push({
          kind: 'out',
          text: `[0${idx + 1}] ${p.title} (${p.role}) — ${p.techStack.join(', ')}`,
        });
      });
    } else if (cmd === 'tutong') {
      onTriggerCatZoomies('tutong');
      out.push({
        kind: 'accent',
        text: 'Tutong activated maximum one-brain-cell zoomies!!',
      });
    } else if (cmd === 'shadow') {
      onTriggerCatZoomies('shadow');
      out.push({
        kind: 'accent',
        text: 'Shadow gives a slow approving blink and goes for a dignified jog.',
      });
    } else if (cmd === 'cat' || cmd === 'catnip' || cmd === 'cats') {
      onTriggerCatZoomies('both');
      out.push({
        kind: 'accent',
        text: 'Catnip deployed! Tutong is zooming and Shadow is mildly intrigued.',
      });
    } else if (cmd === 'persona') {
      togglePersonaMode();
      out.push({
        kind: 'accent',
        text: isPersonaMode ? 'Returning to Clean Studio Mode...' : 'Entering Persona Mode...',
      });
      window.setTimeout(onClose, 500);
    } else if (cmd === 'hire') {
      out.push({
        kind: 'accent',
        text: `Opening contact channel (${PROFILE.email})...`,
      });
      onClose();
      onGoToContact();
    } else if (cmd === 'sudo hire alcaeus') {
      audio.playLevelUp();
      out.push({
        kind: 'accent',
        text: 'ROOT ACCESS GRANTED — VIP client priority unlocked! Email: ' + PROFILE.email,
      });
    } else {
      out.push({
        kind: 'out',
        text: `Command not found: "${raw}". Try "help" (or "sudo hire alcaeus").`,
      });
    }

    pushLines(out);
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Secret Developer Terminal"
          data-testid="secret-terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[125] flex items-center justify-center p-4"
          style={{
            background: 'color-mix(in srgb, var(--bg-base) 72%, black 28%)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="persona-panel flex w-full max-w-xl flex-col overflow-hidden"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--accent-primary)',
            }}
          >
            {/* Titlebar */}
            <div
              className="flex items-center justify-between px-4 py-2.5"
              style={{
                background: 'var(--bg-elevated)',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-2 font-mono-hud text-xs font-bold">
                <Terminal className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                <span style={{ color: 'var(--text-primary)' }}>alcaeus@portfolio: ~</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close secret terminal"
                className="flex h-7 w-7 items-center justify-center rounded border cursor-pointer"
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Output Log */}
            <div
              ref={scrollRef}
              className="font-mono-hud h-64 overflow-y-auto p-4 text-xs leading-relaxed space-y-1.5"
            >
              {logs.map((line) => (
                <div
                  key={line.id}
                  style={{
                    color:
                      line.kind === 'accent'
                        ? 'var(--accent-primary)'
                        : line.kind === 'cmd'
                          ? 'var(--text-primary)'
                          : 'var(--text-muted)',
                    fontWeight: line.kind !== 'out' ? 700 : 400,
                  }}
                >
                  {line.text}
                </div>
              ))}
            </div>

            {/* Command Input */}
            <form
              onSubmit={handleRun}
              className="flex items-center gap-2 px-4 py-3"
              style={{
                background: 'var(--bg-elevated)',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <span
                className="font-mono-hud text-xs font-bold shrink-0"
                style={{ color: 'var(--accent-primary)' }}
              >
                $
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='Type "help", "cat", "whoami", or "sudo hire alcaeus"...'
                aria-label="Terminal command input"
                className="font-mono-hud w-full bg-transparent text-xs font-medium outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
