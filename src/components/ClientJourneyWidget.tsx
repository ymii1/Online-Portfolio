import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';
import { emitCatWorldEvent } from '../utils/catEvents';

export const ClientJourneyWidget: React.FC = () => {
  const { isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [activeRank, setActiveRank] = useState<number>(1);
  const [rankUpFlash, setRankUpFlash] = useState<number>(0);

  const stages = PROFILE.clientJourney;
  const activeStage = stages.find((s) => s.rank === activeRank) ?? stages[0];
  const progressPct = (activeRank / stages.length) * 100;

  const handleSelectRank = (rank: number) => {
    if (rank === activeRank) {
      audio.playTick();
      return;
    }
    setActiveRank(rank);
    setRankUpFlash((n) => n + 1);
    if (rank === stages.length) {
      audio.playLevelUp();
    } else {
      audio.playConfirm();
    }
    const chosen = stages.find((s) => s.rank === rank);
    if (chosen) {
      emitCatWorldEvent({
        type: 'journey-rank',
        rank,
        isMax: rank === stages.length,
        title: chosen.title,
      });
    }
  };

  return (
    <div
      data-testid="client-journey-widget"
      className="persona-panel mb-8 p-5 sm:p-6"
    >
      {/* Header + Rank Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className="font-mono-hud block text-[11px] font-bold tracking-widest uppercase"
            style={{ color: isPersonaMode ? 'var(--text-highlight)' : 'var(--accent-primary)' }}
          >
            {isPersonaMode
              ? 'CLIENT CONFIDANT // FREELANCE WORKFLOW'
              : 'HOW WE WORK TOGETHER'}
          </span>
          <h3
            className={`mt-0.5 ${
              isPersonaMode
                ? 'font-display text-2xl tracking-wide uppercase'
                : 'text-lg font-bold tracking-tight'
            }`}
            style={{ color: 'var(--text-primary)' }}
          >
            {isPersonaMode
              ? `CONFIDANT RANK ${activeRank} / ${stages.length}`
              : 'From Scope to Shipped Product in 4 Clear Steps'}
          </h3>
        </div>

        {/* Persona Rank-Up Pill or Clean Progress Counter */}
        <div className="flex items-center gap-2">
          {isPersonaMode && rankUpFlash > 0 && !reducedMotion && (
            <motion.span
              key={rankUpFlash}
              initial={{ opacity: 0, scale: 0.85, y: 4 }}
              animate={{ opacity: [0, 1, 1, 0], scale: [0.85, 1.05, 1, 0.96], y: 0 }}
              transition={{ duration: 1.35 }}
              className="persona-badge px-2.5 py-0.5 text-[10px]"
            >
              <span>
                <Sparkles className="h-3 w-3" />
                {activeRank === stages.length ? 'RANK MAX!' : 'RANK UP!'}
              </span>
            </motion.span>
          )}
          <span
            className="font-mono-hud px-2.5 py-1 text-xs font-bold"
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {activeStage.timeline}
          </span>
        </div>
      </div>

      {/* Interactive 4-Step Rank Selector */}
      <div
        role="tablist"
        aria-label="Client project workflow stages"
        className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {stages.map((stage) => {
          const isCurrent = stage.rank === activeRank;
          const isReached = stage.rank <= activeRank;
          return (
            <button
              key={stage.rank}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onMouseEnter={() => audio.playTick()}
              onClick={() => handleSelectRank(stage.rank)}
              className={`persona-btn flex flex-col items-start px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isCurrent && isPersonaMode ? 'persona-active-frame' : ''
              }`}
              style={{
                background: isCurrent
                  ? 'var(--accent-primary)'
                  : isReached
                    ? 'var(--bg-elevated)'
                    : 'var(--bg-surface)',
                color: isCurrent ? 'var(--text-on-accent)' : 'var(--text-primary)',
                border: `1.5px solid ${
                  isCurrent
                    ? 'var(--border-sharp)'
                    : isReached
                      ? 'var(--accent-primary)'
                      : 'var(--border-subtle)'
                }`,
              }}
            >
              <span className="font-mono-hud text-[10px] font-bold tracking-wider uppercase opacity-85">
                {isPersonaMode ? `RANK 0${stage.rank}` : `STEP 0${stage.rank}`}
              </span>
              <span className="mt-0.5 text-xs font-bold sm:text-sm">{stage.title}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Progress Gauge */}
      <div
        className="mt-3 h-1.5 w-full overflow-hidden"
        style={{ background: 'var(--bg-elevated)' }}
        aria-hidden="true"
      >
        <motion.div
          className="h-full"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{ background: 'var(--accent-primary)' }}
        />
      </div>

      {/* Active Stage Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStage.rank}
          role="tabpanel"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
        >
          <div className="max-w-2xl">
            <span
              className="font-mono-hud text-[10px] font-bold tracking-widest uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              {isPersonaMode ? activeStage.personaRank : `PHASE 0${activeStage.rank} · ${activeStage.timeline}`}
            </span>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {activeStage.summary}
            </p>
          </div>

          <div
            className="flex shrink-0 items-start gap-2 px-3.5 py-2.5 sm:max-w-xs"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: isPersonaMode ? 'var(--text-highlight)' : 'var(--accent-primary)' }}
            />
            <div>
              <span
                className="font-mono-hud block text-[10px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Deliverable
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                {activeStage.deliverable}
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
