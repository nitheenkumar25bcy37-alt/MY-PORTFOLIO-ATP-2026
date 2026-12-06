import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import {
  nextSubmitMorphState,
  type SubmitMorphState,
} from '../utils/motionMath';
import { LiquidButton, LiquidLink } from './LiquidButton';

interface ContactSectionProps {
  nameInputRef: RefObject<HTMLInputElement | null>;
  reducedMotion: boolean;
}

interface FormStatus {
  type: 'success' | 'error';
  message: string;
  mailtoUrl?: string;
  formattedBody?: string;
}

export function ContactSection({
  nameInputRef,
  reducedMotion,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [btnState, setBtnState] = useState<SubmitMorphState>('idle');
  const [copied, setCopied] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const triggerError = (errorMessage: string) => {
    clearTimers();
    setStatus({ type: 'error', message: errorMessage });
    setBtnState('idle');
    window.requestAnimationFrame(() => {
      setBtnState((curr) => nextSubmitMorphState(curr, 'INVALID'));
    });
    const resetTimer = window.setTimeout(() => {
      setBtnState((curr) => nextSubmitMorphState(curr, 'RESET'));
    }, 520);
    timersRef.current.push(resetTimer);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (btnState === 'loading') return;
    setCopied(false);

    if (honeypot.trim() !== '') {
      setStatus({
        type: 'success',
        message: 'Message received. Thank you for reaching out.',
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      triggerError('Please fill in your name, email, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerError('Please enter a valid email address.');
      return;
    }

    clearTimers();
    const subject = encodeURIComponent(`Portfolio Contact from ${trimmedName}`);
    const plainBody = `Name: ${trimmedName}\nEmail: ${trimmedEmail}\nPhone: ${
      trimmedPhone || 'N/A'
    }\n\n${trimmedMessage}`;
    const mailtoUrl = `${PORTFOLIO_DATA.links.email.url}?subject=${subject}&body=${encodeURIComponent(
      plainBody
    )}`;

    if (reducedMotion) {
      setBtnState('success');
      setStatus({
        type: 'success',
        message:
          'Message prepared. Launch your email client or copy the message below.',
        mailtoUrl,
        formattedBody: plainBody,
      });
      const resetTimer = window.setTimeout(() => setBtnState('idle'), 1400);
      timersRef.current.push(resetTimer);
      return;
    }

    setBtnState((curr) => nextSubmitMorphState(curr, 'SUBMIT'));

    const doneTimer = window.setTimeout(() => {
      setBtnState((curr) => nextSubmitMorphState(curr, 'VALID_DONE'));
      setStatus({
        type: 'success',
        message:
          'Message prepared. Launch your email client or copy the message below.',
        mailtoUrl,
        formattedBody: plainBody,
      });

      const resetTimer = window.setTimeout(() => {
        setBtnState((curr) => nextSubmitMorphState(curr, 'RESET'));
      }, 1900);
      timersRef.current.push(resetTimer);
    }, 520);

    timersRef.current.push(doneTimer);
  };

  const handleCopy = async () => {
    if (!status?.formattedBody) return;
    try {
      await navigator.clipboard.writeText(status.formattedBody);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="reveal-child grid gap-4 rounded-xl border p-6"
        style={{
          ['--stagger-index' as string]: 1,
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Honeypot hidden field */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label htmlFor="hp-website">Leave this field empty</label>
          <input
            id="hp-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor="contact-name"
            className="text-xs font-bold"
            style={{ color: 'var(--text)' }}
          >
            Name *
          </label>
          <input
            ref={nameInputRef}
            id="contact-name"
            name="name"
            type="text"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none transition-colors duration-300 focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--text)',
            }}
          />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor="contact-email"
            className="text-xs font-bold"
            style={{ color: 'var(--text)' }}
          >
            Email *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none transition-colors duration-300 focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--text)',
            }}
          />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor="contact-phone"
            className="text-xs font-bold"
            style={{ color: 'var(--text)' }}
          >
            Phone (optional)
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            placeholder="+91 ..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none transition-colors duration-300 focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--text)',
            }}
          />
        </div>

        <div className="grid gap-1.5">
          <label
            htmlFor="contact-message"
            className="text-xs font-bold"
            style={{ color: 'var(--text)' }}
          >
            Message *
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            placeholder="Internship opportunity, security project, or hello..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-md border px-3.5 py-2.5 text-sm outline-none transition-colors duration-300 focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
              color: 'var(--text)',
            }}
          />
        </div>

        <div>
          <LiquidButton
            type="submit"
            variant="primary"
            magnetic={btnState === 'idle'}
            reducedMotion={reducedMotion}
            disabled={btnState === 'loading'}
            data-state={btnState}
            data-testid="contact-submit-btn"
            aria-label={
              btnState === 'loading'
                ? 'Sending message'
                : btnState === 'success'
                ? 'Message ready'
                : 'Send Message'
            }
            className="submit-morph-btn inline-flex w-[166px] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-5 py-2.5 text-sm font-bold"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            {btnState === 'loading' ? (
              <span className="morph-spinner" aria-hidden="true" />
            ) : btnState === 'success' ? (
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                <span>Ready</span>
              </span>
            ) : (
              <span>Send Message</span>
            )}
          </LiquidButton>
        </div>

        <div
          className="accordion-shell"
          data-open={status ? 'true' : 'false'}
        >
          <div className="accordion-inner">
            {status && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-md border p-3.5 text-sm"
                style={{
                  borderColor:
                    status.type === 'success'
                      ? 'var(--success)'
                      : 'var(--danger)',
                  color:
                    status.type === 'success'
                      ? 'var(--success)'
                      : 'var(--danger)',
                  backgroundColor:
                    status.type === 'success'
                      ? 'rgba(74, 222, 128, 0.08)'
                      : 'rgba(248, 113, 113, 0.08)',
                }}
              >
                <p className="m-0 font-medium">{status.message}</p>
                {status.mailtoUrl && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <LiquidLink
                      href={status.mailtoUrl}
                      variant="primary"
                      reducedMotion={reducedMotion}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Email Client</span>
                    </LiquidLink>
                    <LiquidButton
                      type="button"
                      variant="surface"
                      reducedMotion={reducedMotion}
                      onClick={handleCopy}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text)',
                      }}
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied' : 'Copy Message'}</span>
                    </LiquidButton>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </form>

      {/* Direct Channels Card */}
      <div
        className="reveal-child rounded-xl border p-6"
        style={{
          ['--stagger-index' as string]: 2,
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <h3
          className="font-display mt-0 mb-2 text-xl font-bold"
          style={{ color: 'var(--text)' }}
        >
          Direct Channels
        </h3>
        <p className="mb-5 text-sm" style={{ color: 'var(--text-muted)' }}>
          Prefer direct links or terminal commands? Reach out through any channel
          below.
        </p>
        <ul className="grid gap-3">
          {Object.values(PORTFOLIO_DATA.links).map((link) => {
            const isExternal = link.url.startsWith('http');
            return (
              <li
                key={link.label}
                className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-b-0 last:pb-0"
                style={{ borderColor: 'var(--border)' }}
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {link.label}
                </span>
                <a
                  href={link.url}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <span>{link.handle}</span>
                  {isExternal && (
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
