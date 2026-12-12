import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE, SocialLinkItem } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';
import { DialogueContactBox } from './DialogueContactBox';
import { ClientJourneyWidget } from './ClientJourneyWidget';

const SOCIAL_ICON_MAP: Record<SocialLinkItem['icon'], React.FC<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
};

export const SocialLinksSection: React.FC = () => {
  const { isPersonaMode, reducedMotion, audio } = usePersonaTheme();

  return (
    <section id="social" className="relative z-10 py-14 pb-28 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          {isPersonaMode && (
            <span className="persona-badge px-3 py-1 text-xs">
              <span>04 // CONFIDANTS</span>
            </span>
          )}
          <h2
            className={`persona-heading ${isPersonaMode ? 'mt-2 text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}
            style={{ color: 'var(--text-primary)' }}
          >
            {isPersonaMode ? 'SOCIAL LINKS & CONTACT' : 'Contact & Links'}
          </h2>
        </div>

        {/* 4-Stage Freelance Workflow / Confidant Rank Progression */}
        <ClientJourneyWidget />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Confidant / Social Link Rank Cards */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {PROFILE.socialLinks.map((item, idx) => {
              const Icon = SOCIAL_ICON_MAP[item.icon];
              // In-app Android WebViews (Messenger/Instagram) fail on raw `mailto:` with ERR_UNKNOWN_URL_SCHEME
              const resolvedHref =
                item.icon === 'mail'
                  ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}`
                  : item.href;
              return (
                <motion.a
                  key={item.id}
                  href={resolvedHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.22, delay: idx * 0.05 }}
                  onMouseEnter={() => audio.playTick()}
                  onClick={() => audio.playConfirm()}
                  className="persona-panel persona-panel-interactive group flex items-start gap-4 p-5"
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center border-2"
                    style={{
                      background: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                      borderColor: 'var(--border-sharp)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="persona-badge px-2 py-0.5 text-[10px]">
                        <span>
                          {item.arcana} · {item.rank}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: 'var(--text-primary)' }}
                      />
                    </div>
                    <h3
                      className="font-display mt-1.5 text-2xl tracking-wide uppercase"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.name}
                    </h3>
                    <p
                      className="font-mono-hud truncate text-xs font-bold"
                      style={{ color: 'var(--text-highlight)' }}
                    >
                      {item.handle}
                    </p>
                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {item.description}
                    </p>
                  </div>
                </motion.a>
              );
            })}
          </div>

          {/* Interactive RPG Dialogue Contact Box */}
          <div className="lg:col-span-7">
            <DialogueContactBox />
          </div>
        </div>
      </div>
    </section>
  );
};
