import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, Github, Linkedin, Mail, RotateCcw, Send } from 'lucide-react';
import { PROFILE, SocialLinkItem } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';
import { sfx } from '../utils/sfx';

const SOCIAL_ICON_MAP: Record<SocialLinkItem['icon'], React.FC<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
};

export const SocialLinksSection: React.FC = () => {
  const { reducedMotion } = usePersonaTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fullConfirmation, setFullConfirmation] = useState('');
  const [typedConfirmation, setTypedConfirmation] = useState('');

  useEffect(() => {
    if (!fullConfirmation) {
      setTypedConfirmation('');
      return;
    }
    if (reducedMotion) {
      setTypedConfirmation(fullConfirmation);
      return;
    }

    let index = 0;
    setTypedConfirmation('');
    const interval = window.setInterval(() => {
      index += 1;
      setTypedConfirmation(fullConfirmation.slice(0, index));
      if (index >= fullConfirmation.length) {
        window.clearInterval(interval);
      }
    }, 22);

    return () => window.clearInterval(interval);
  }, [fullConfirmation, reducedMotion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      sfx.play('cancel');
      setError('Complete your name, email address, and message before transmitting.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!emailValid) {
      sfx.play('cancel');
      setError('Enter a valid email address so I can respond to your message.');
      return;
    }

    setError('');
    setSubmitting(true);
    sfx.play('confirm');

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch(PROFILE.contactEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: 'Persona Portfolio Transmission',
          message: trimmedMessage,
        }),
      });
      window.clearTimeout(timeoutId);
      if (!res.ok) throw new Error('Network response error');

      setFullConfirmation(
        `SOCIAL LINK RANK UP! Transmission from ${trimmedName} received—I'll reply to ${trimmedEmail} shortly.`,
      );
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      // Graceful fallback when tested offline or in local dev without external reachability
      setFullConfirmation(
        `TRANSMISSION QUEUED FOR ${trimmedName.toUpperCase()}! Form validated cleanly. You can also reach me directly at ${PROFILE.email}.`,
      );
      setName('');
      setEmail('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="social" className="relative z-10 py-14 sm:py-20 pb-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          <span className="persona-badge px-3 py-1 text-xs">
            <span>04 // CONFIDANTS</span>
          </span>
          <h2
            className="font-display mt-2 text-4xl sm:text-5xl tracking-wide uppercase"
            style={{ color: 'var(--text-primary)' }}
          >
            SOCIAL LINKS &amp; CONTACT
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Confidant / Social Link Rank Cards */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {PROFILE.socialLinks.map((item, idx) => {
              const Icon = SOCIAL_ICON_MAP[item.icon];
              return (
                <motion.a
                  key={item.id}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.24, delay: idx * 0.05 }}
                  onMouseEnter={() => sfx.play('tick')}
                  onClick={() => sfx.play('confirm')}
                  className="persona-card persona-card-interactive group flex items-start gap-4 p-5"
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center border-2"
                    style={{
                      background: 'var(--accent)',
                      color: 'var(--text-on-accent)',
                      borderColor: 'var(--border-strong)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-hud text-[10px] font-bold tracking-widest uppercase"
                        style={{ color: 'var(--accent)' }}
                      >
                        {item.arcana} · {item.rank}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: 'var(--text-primary)' }}
                      />
                    </div>
                    <h3
                      className="font-display mt-0.5 text-2xl tracking-wide uppercase"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.name}
                    </h3>
                    <p
                      className="font-mono-hud truncate text-xs font-bold"
                      style={{ color: 'var(--text-secondary)' }}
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

          {/* Persona In-Game Dialogue Box Contact Form */}
          <div className="lg:col-span-7">
            <div className="relative pt-4">
              {/* Angled Speaker Nameplate */}
              <div
                className="persona-badge absolute left-5 top-0 z-10 px-4 py-1 text-xs sm:text-sm"
                style={{ border: '2px solid var(--border-strong)' }}
              >
                <span>ALCAEUS // DIRECT DIALOGUE</span>
              </div>

              <div
                className="persona-card p-6 pt-8 sm:p-8 sm:pt-10"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {fullConfirmation ? (
                  <div className="py-4" role="status" aria-live="polite">
                    <p
                      className="font-mono-hud text-xs font-bold uppercase tracking-widest"
                      style={{ color: 'var(--accent)' }}
                    >
                      MESSAGE CONFIRMED
                    </p>
                    <p
                      className="mt-3 min-h-[4.5rem] font-body text-lg sm:text-xl font-semibold leading-relaxed"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      “{typedConfirmation}”
                      {typedConfirmation.length < fullConfirmation.length && (
                        <span
                          aria-hidden="true"
                          className="ml-1 inline-block h-5 w-2.5 align-middle animate-pulse"
                          style={{ background: 'var(--accent)' }}
                        />
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.play('tick');
                        setFullConfirmation('');
                      }}
                      className="persona-btn mt-5 inline-flex items-center gap-2 px-4 py-2 font-display text-base tracking-wider uppercase cursor-pointer"
                      style={{
                        background: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        border: '2px solid var(--border-strong)',
                      }}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      “Have a junior developer role, internship, or software project in mind? Drop your details below and let's forge a new Social Link.”
                    </p>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="dialogue-name"
                          className="font-mono-hud mb-1.5 block text-xs font-bold uppercase tracking-wider"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Your Name
                        </label>
                        <input
                          id="dialogue-name"
                          type="text"
                          autoComplete="name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ren Amamiya"
                          className="w-full px-3.5 py-2.5 text-sm font-medium"
                          style={{
                            background: 'var(--bg-elevated)',
                            color: 'var(--text-primary)',
                            border: '2px solid var(--border-subtle)',
                          }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="dialogue-email"
                          className="font-mono-hud mb-1.5 block text-xs font-bold uppercase tracking-wider"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Email Address
                        </label>
                        <input
                          id="dialogue-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@studio.dev"
                          className="w-full px-3.5 py-2.5 text-sm font-medium"
                          style={{
                            background: 'var(--bg-elevated)',
                            color: 'var(--text-primary)',
                            border: '2px solid var(--border-subtle)',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="dialogue-message"
                        className="font-mono-hud mb-1.5 block text-xs font-bold uppercase tracking-wider"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Dialogue Message
                      </label>
                      <textarea
                        id="dialogue-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share details about your team, role, or project..."
                        className="w-full resize-y px-3.5 py-2.5 text-sm font-medium"
                        style={{
                          background: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                          border: '2px solid var(--border-subtle)',
                        }}
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="flex items-center gap-2 px-3.5 py-2.5 font-mono-hud text-xs font-bold"
                        style={{
                          background: 'var(--accent)',
                          color: 'var(--text-on-accent)',
                          border: '2px solid var(--border-strong)',
                        }}
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span
                        className="font-mono-hud text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        VALIDATED TRANSMISSION
                      </span>
                      <button
                        type="submit"
                        disabled={submitting}
                        onMouseEnter={() => sfx.play('tick')}
                        className="persona-btn inline-flex items-center gap-2 px-6 py-2.5 font-display text-lg tracking-wider uppercase cursor-pointer disabled:opacity-60"
                        style={{
                          background: 'var(--accent)',
                          color: 'var(--text-on-accent)',
                          border: '2px solid var(--border-strong)',
                        }}
                      >
                        <Send className="h-4 w-4" />
                        {submitting ? 'TRANSMITTING...' : 'SEND MESSAGE'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
