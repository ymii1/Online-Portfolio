import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  MessageSquare,
  Radio,
  RotateCcw,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePersonaTheme } from '../context/ThemeContext';
import { useTypewriter } from '../hooks/useTypewriter';
import { emitCatWorldEvent } from '../utils/catEvents';

type DialogueState = 'idle' | 'typing' | 'error' | 'sent';
type FieldKey = 'name' | 'email' | 'message';

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const AVATAR_STATUS_META: Record<
  DialogueState,
  { label: string; Icon: React.FC<{ className?: string }> }
> = {
  idle: { label: 'STANDBY', Icon: Radio },
  typing: { label: 'TYPING', Icon: MessageSquare },
  error: { label: 'MISSING INTEL', Icon: AlertTriangle },
  sent: { label: 'RANK UP!', Icon: Award },
};

const PROJECT_TYPES = [
  'Custom Web App',
  'Storefront / Landing Page',
  'Backend / API',
  'Bug Fix / Redesign',
  'Other',
] as const;

export const DialogueContactBox: React.FC = () => {
  const { isPersonaMode, reducedMotion, audio } = usePersonaTheme();
  const [selectedTypes, setSelectedTypes] = useState<string[]>([PROJECT_TYPES[0]]);
  const [otherTypeText, setOtherTypeText] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [dialogueState, setDialogueState] = useState<DialogueState>('idle');
  const [activePrompt, setActivePrompt] = useState<string>(PROFILE.dialogue.prompts.idle);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedFallback, setCopiedFallback] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { displayed, isTyping, skip } = useTypewriter({
    text: activePrompt,
    speedMs: 18,
    reducedMotion: reducedMotion || !isPersonaMode,
    onChar: isPersonaMode ? audio.playBlip : undefined,
  });

  // Allow pressing Space outside inputs/textareas to skip typewriter to full text
  useEffect(() => {
    if (!isTyping) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (!isEditable && e.code === 'Space') {
        e.preventDefault();
        skip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTyping, skip]);

  const handleFieldFocus = (field: FieldKey) => {
    if (dialogueState === 'sent') return;
    setDialogueState('typing');
    setActivePrompt(PROFILE.dialogue.prompts[field]);
    audio.playTick();
    emitCatWorldEvent({ type: 'contact-focus', field });
  };

  const hasOtherSelected = selectedTypes.includes('Other');

  const toggleProjectType = (type: string) => {
    audio.playTick();
    setSelectedTypes((prev) => {
      if (prev.includes(type)) {
        // Keep at least one option selected if the user tries to uncheck the last one
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== type);
      }
      return [...prev, type];
    });
  };

  const getFormattedProjectTypes = () => {
    const resolved = selectedTypes.map((t) =>
      t === 'Other' && otherTypeText.trim() ? `Other: ${otherTypeText.trim()}` : t,
    );
    return resolved.join(', ');
  };

  const handleReset = () => {
    audio.playConfirm();
    setSelectedTypes([PROJECT_TYPES[0]]);
    setOtherTypeText('');
    setName('');
    setEmail('');
    setMessage('');
    setFieldErrors({});
    setSubmitNotice(null);
    setSubmitError(null);
    setDialogueState('idle');
    setActivePrompt(PROFILE.dialogue.prompts.idle);
  };

  const buildGmailComposeHref = () => {
    const projectSummary = getFormattedProjectTypes();
    const subj = encodeURIComponent(
      `[${projectSummary}] Project Brief from ${name.trim() || 'Portfolio Visitor'}`,
    );
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nProject Type(s): ${projectSummary}\n\n${message.trim()}`,
    );
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}&su=${subj}&body=${body}`;
  };

  const handleCopyFallback = async () => {
    const projectSummary = getFormattedProjectTypes();
    const formatted = `To: ${PROFILE.email}\nSubject: [${projectSummary}] Project Brief from ${name.trim()}\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nProject Type(s): ${projectSummary}\n\n${message.trim()}`;
    try {
      await navigator.clipboard.writeText(formatted);
      audio.playConfirm();
      setCopiedFallback(true);
      window.setTimeout(() => setCopiedFallback(false), 2600);
    } catch {
      audio.playTick();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const nextErrors: FieldErrors = {};
    if (!trimmedName) nextErrors.name = 'MISSING INTEL: Enter your name.';
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'MISSING INTEL: Enter a valid email address.';
    }
    if (!trimmedMessage) nextErrors.message = 'MISSING INTEL: Write a brief message.';

    if (Object.keys(nextErrors).length > 0) {
      audio.playError();
      setFieldErrors(nextErrors);
      setSubmitError(null);
      setDialogueState('error');
      setActivePrompt(PROFILE.dialogue.prompts.error);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setSubmitNotice(null);
    setSubmitting(true);
    audio.playConfirm();

    const controller = new AbortController();
    const useWeb3Forms = Boolean(PROFILE.web3formsAccessKey);
    const timeoutId = window.setTimeout(() => controller.abort(), useWeb3Forms ? 12000 : 8500);

    const projectSummary = getFormattedProjectTypes();

    try {
      const endpoint = useWeb3Forms ? 'https://api.web3forms.com/submit' : PROFILE.contactEndpoint;
      const payload = useWeb3Forms
        ? {
            access_key: PROFILE.web3formsAccessKey,
            from_name: 'Online Portfolio Inquiry',
            name: trimmedName,
            email: trimmedEmail,
            project_types: projectSummary,
            subject: `[${projectSummary}] Portfolio Inquiry from ${trimmedName}`,
            message: trimmedMessage,
          }
        : {
            name: trimmedName,
            email: trimmedEmail,
            project_types: projectSummary,
            message: trimmedMessage,
            _subject: `[${projectSummary}] Portfolio Inquiry from ${trimmedName}`,
            _template: 'table',
            _captcha: 'false',
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });
      window.clearTimeout(timeoutId);

      const data = (await res.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
      };
      const isOk = res.ok && (data.success === true || data.success === 'true');
      const serverMsg = typeof data.message === 'string' ? data.message : '';

      if (!isOk) {
        if (/activat/i.test(serverMsg)) {
          setSubmitError(
            `FormSubmit needs one-time activation: check ${PROFILE.email} (and Spam) for the "Activate Form" email, or send via Gmail below.`,
          );
        } else {
          setSubmitError(
            serverMsg || 'The mail relay is busy right now. Send directly via Gmail or copy your message below.',
          );
        }
        setDialogueState('error');
        setActivePrompt(
          'RELAY BUSY — Tap "Open in Gmail" or "Copy Brief" below to send your message right away.',
        );
        audio.playError();
        return;
      }

      setSubmitNotice(
        `Your project brief (${projectSummary}) was sent to ${PROFILE.email}. I'll reply to ${trimmedEmail} soon!`,
      );
      setDialogueState('sent');
      setActivePrompt(
        `SOCIAL LINK RANK UP! Transmission from ${trimmedName} delivered—I will reply to ${trimmedEmail} soon.`,
      );
      audio.playLevelUp();
      emitCatWorldEvent({ type: 'contact-sent', name: trimmedName });
    } catch (err) {
      window.clearTimeout(timeoutId);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      setSubmitError(
        isAbort
          ? 'The mail relay is taking too long right now. Tap "Open in Gmail" or copy your brief below.'
          : 'Could not reach the mail relay. Tap "Open in Gmail" or copy your brief below.',
      );
      setDialogueState('error');
      setActivePrompt('RELAY UNAVAILABLE — Tap "Open in Gmail" or "Copy Brief" below so your message still gets through.');
      audio.playError();
    } finally {
      setSubmitting(false);
    }
  };

  const { label: avatarStatusLabel, Icon: AvatarIcon } = AVATAR_STATUS_META[dialogueState];

  return (
    <div className={`relative ${isPersonaMode ? 'pt-5' : ''}`}>
      {/* Angled Speaker Nameplate (Persona Mode only) */}
      {isPersonaMode && (
        <div className="persona-badge persona-active-frame absolute left-4 top-0 z-10 px-4 py-1 text-xs sm:text-sm">
          <span>{PROFILE.dialogue.speaker}</span>
        </div>
      )}

      <div className={`persona-panel ${isPersonaMode ? 'p-5 pt-8 sm:p-7 sm:pt-9' : 'p-6 sm:p-7'}`}>
        {/* Persona Speech Header (Persona Mode) vs. Calm Intro (Clean Mode) */}
        {isPersonaMode ? (
          <div
            role="button"
            tabIndex={0}
            aria-label="Dialogue prompt box. Click or press Space to skip typewriter animation."
            onClick={() => isTyping && skip()}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.code === 'Space') && isTyping) {
                e.preventDefault();
                skip();
              }
            }}
            className="mb-6 flex flex-col gap-4 border-2 p-4 sm:flex-row sm:items-center cursor-pointer"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--border-sharp)',
            }}
          >
            {/* Era-Styled Reactive Status Avatar Frame */}
            <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:gap-1.5">
              <div
                className="persona-active-frame flex h-14 w-14 items-center justify-center"
                style={{
                  background:
                    dialogueState === 'error' || dialogueState === 'sent'
                      ? 'var(--accent-primary)'
                      : 'var(--bg-surface)',
                  color:
                    dialogueState === 'error' || dialogueState === 'sent'
                      ? 'var(--text-on-accent)'
                      : 'var(--text-primary)',
                }}
              >
                <AvatarIcon className="h-6 w-6" />
              </div>
              <span
                className="font-mono-hud text-[10px] font-bold tracking-wider uppercase"
                style={{ color: 'var(--text-highlight)' }}
              >
                {avatarStatusLabel}
              </span>
            </div>

            {/* Typewriter Speech Text */}
            <div className="min-w-0 flex-1" aria-live="polite">
              <p
                className="min-h-[3rem] text-sm sm:text-base font-medium leading-relaxed"
                style={{ color: 'var(--text-primary)' }}
              >
                “{displayed}”
                {isTyping && (
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-4 w-2 align-middle animate-pulse"
                    style={{ background: 'var(--accent-primary)' }}
                  />
                )}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span
                  className="font-mono-hud text-[10px] uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {isTyping ? 'CLICK OR PRESS SPACE TO SKIP' : 'READY FOR INPUT'}
                </span>
                <span
                  aria-hidden="true"
                  className={`inline-flex items-center font-mono-hud text-xs font-bold ${
                    !reducedMotion ? 'animate-pulse' : ''
                  }`}
                  style={{ color: 'var(--text-highlight)' }}
                >
                  NEXT <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-5">
            <h3 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Send a Project Brief
            </h3>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Share what you need built or improved and I'll reply with a timeline and estimate.
            </p>
          </div>
        )}

        {/* Mission Sent Celebratory State vs. Interactive Form */}
        {dialogueState === 'sent' ? (
          <div
            role="status"
            className="border-2 p-5 text-center sm:p-6"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--border-sharp)',
            }}
          >
            <span className="persona-badge px-3 py-1 text-xs">
              <span>SOCIAL LINK RANK UP!</span>
            </span>
            <p
              className="font-display mt-3 text-3xl tracking-wide uppercase"
              style={{ color: 'var(--text-primary)' }}
            >
              TRANSMISSION COMPLETE
            </p>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              {submitNotice || `Your message has been delivered. You can also connect directly via ${PROFILE.email}.`}
            </p>
            <button
              type="button"
              onClick={handleReset}
              onMouseEnter={() => audio.playTick()}
              className="persona-btn persona-active-frame mt-5 inline-flex items-center gap-2 px-5 py-2.5 font-display text-lg tracking-wider uppercase cursor-pointer"
              style={{
                background: 'var(--accent-primary)',
                color: 'var(--text-on-accent)',
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Multi-Select Project-Type Chips + Optional "Other" Specification */}
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span
                  className="font-mono-hud text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {isPersonaMode ? 'MISSION TYPE (MULTI-SELECT)' : 'Project Type (Select all that apply)'}
                </span>
                <span
                  className="font-mono-hud text-[10px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {selectedTypes.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Project Types">
                {PROJECT_TYPES.map((type) => {
                  const selected = selectedTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selected}
                      onMouseEnter={() => audio.playTick()}
                      onClick={() => toggleProjectType(type)}
                      className="persona-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                      style={{
                        background: selected ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                        color: selected ? 'var(--text-on-accent)' : 'var(--text-primary)',
                        border: `1.5px solid ${selected ? 'var(--border-sharp)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                      {type}
                    </button>
                  );
                })}
              </div>

              {hasOtherSelected && (
                <div className="mt-2.5">
                  <label htmlFor="dialogue-other-type" className="sr-only">
                    Specify your custom project type
                  </label>
                  <input
                    id="dialogue-other-type"
                    type="text"
                    value={otherTypeText}
                    onFocus={() => audio.playTick()}
                    onChange={(e) => setOtherTypeText(e.target.value)}
                    placeholder="What specifically would you like built? (e.g., Booking system, POS, Mobile app...)"
                    className="w-full rounded-none px-3.5 py-2 text-sm font-medium"
                    style={{
                      background: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      border: '2px solid var(--border-sharp)',
                    }}
                  />
                </div>
              )}
            </div>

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
                  onFocus={() => handleFieldFocus('name')}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder={isPersonaMode ? 'Makoto Yuki' : 'Alex Rivera'}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full rounded-none px-3.5 py-2.5 text-sm font-medium"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: `2px solid ${fieldErrors.name ? 'var(--border-sharp)' : 'var(--border-subtle)'}`,
                  }}
                />
                {fieldErrors.name && (
                  <p
                    role="alert"
                    className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-1 font-mono-hud text-[11px] font-bold"
                    style={{
                      background: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                    }}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.name}</span>
                  </p>
                )}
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
                  onFocus={() => handleFieldFocus('email')}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@studio.dev"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full rounded-none px-3.5 py-2.5 text-sm font-medium"
                  style={{
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: `2px solid ${fieldErrors.email ? 'var(--border-sharp)' : 'var(--border-subtle)'}`,
                  }}
                />
                {fieldErrors.email && (
                  <p
                    role="alert"
                    className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-1 font-mono-hud text-[11px] font-bold"
                    style={{
                      background: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                    }}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="dialogue-message"
                className="font-mono-hud mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--text-primary)' }}
              >
                Mission Message
              </label>
              <textarea
                id="dialogue-message"
                rows={4}
                required
                value={message}
                onFocus={() => handleFieldFocus('message')}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message) {
                    setFieldErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                placeholder="Tell me about your web app, storefront, rough timeline, or goals..."
                aria-invalid={Boolean(fieldErrors.message)}
                className="w-full resize-y rounded-none px-3.5 py-2.5 text-sm font-medium"
                style={{
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: `2px solid ${fieldErrors.message ? 'var(--border-sharp)' : 'var(--border-subtle)'}`,
                }}
              />
              {fieldErrors.message && (
                <p
                  role="alert"
                  className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-1 font-mono-hud text-[11px] font-bold"
                  style={{
                    background: 'var(--accent-primary)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.message}</span>
                </p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex flex-col gap-3 border-2 p-3.5 text-xs"
                style={{
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--border-sharp)',
                }}
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: 'var(--text-highlight)' }}
                  />
                  <span>{submitError}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildGmailComposeHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="persona-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono-hud text-[11px] font-bold uppercase"
                    style={{
                      background: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                    }}
                  >
                    Open in Gmail
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyFallback}
                    className="persona-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono-hud text-[11px] font-bold uppercase cursor-pointer"
                    style={{
                      background: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1.5px solid var(--border-sharp)',
                    }}
                  >
                    {copiedFallback ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedFallback ? 'Copied!' : 'Copy Brief & Email'}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span
                className="font-mono-hud text-[11px] uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                CLIENT-VALIDATED TRANSMISSION
              </span>
              <button
                type="submit"
                disabled={submitting}
                onMouseEnter={() => audio.playTick()}
                className="persona-btn persona-active-frame inline-flex items-center gap-2 px-6 py-2.5 font-display text-lg tracking-wider uppercase cursor-pointer disabled:opacity-60"
                style={{
                  background: 'var(--accent-primary)',
                  color: 'var(--text-on-accent)',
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
  );
};
