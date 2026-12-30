import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  Check,
  Clock,
  Copy,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { submitContactInquiry } from '../lib/portfolioService';
import { ScrollReveal } from './ScrollReveal';

interface FieldErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

interface ContactProps {
  bookmarks?: string[];
  onToast?: (msg: string) => void;
}

function useNagaClock() {
  const compute = () => {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(now);
    const hour24 = Number(
      new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        hour12: false,
      }).format(now)
    );
    const online = hour24 >= 9 && hour24 < 22;
    return { formatted, online, label: online ? 'Likely online now' : 'Outside daytime hours' };
  };
  const [clock, setClock] = useState(compute);
  useEffect(() => {
    const id = window.setInterval(() => setClock(compute()), 30000);
    return () => window.clearInterval(id);
  }, []);
  return clock;
}

const TIMELINES = ['Immediate / ASAP', 'This Month', 'Next Quarter', 'Flexible'];

export function Contact({ bookmarks = [], onToast }: ContactProps) {
  const { data } = usePortfolio();
  const profile = data.profile;
  const socialLinks = data.socialLinks;
  const nagaClock = useNagaClock();

  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [inquiryType, setInquiryType] = useState('Game Development');
  const [timeline, setTimeline] = useState('Flexible');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [serverReceiptMessage, setServerReceiptMessage] = useState<string>('');

  const savedProjects = data.projects.filter((p) => bookmarks.includes(p.id));

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleAttachShortlist = () => {
    if (savedProjects.length === 0) return;
    const listText = savedProjects.map((p) => `• ${p.title} (${p.year}, ${p.category === 'Self-Commissioned Web Games' ? 'Client Web Games' : p.category})`).join('\n');
    const block = `\n\nProjects I liked from your portfolio:\n${listText}`;
    setMessage((prev) => (prev.includes('Projects I liked') ? prev : `${prev.trim()}${block}`.trim()));
    if (!subject.trim()) {
      setSubject(`Inquiry referencing ${savedProjects.map((p) => p.title).slice(0, 2).join(', ')}`);
    }
    onToast?.(`Attached ${savedProjects.length} shortlisted project(s)`);
  };

  const buildGmailComposeUrl = () => {
    const safeSubject = subject.trim() || `Inquiry: ${inquiryType}`;
    const bodyLines = [
      name.trim() ? `Name: ${name.trim()}` : '',
      email.trim() ? `Reply to: ${email.trim()}` : '',
      `Topic: ${inquiryType} · ${timeline}`,
      '',
      message.trim(),
    ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: profile.email,
      su: safeSubject,
      body: bodyLines.join('\n'),
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  };

  const handleCopyDraft = async () => {
    const draft = [
      `To: ${profile.email}`,
      `Subject: ${subject.trim() || `Inquiry: ${inquiryType}`}`,
      `Topic: ${inquiryType} · ${timeline}`,
      name.trim() ? `From: ${name.trim()}${email.trim() ? ` <${email.trim()}>` : ''}` : '',
      '',
      message.trim(),
    ]
      .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      .join('\n');
    try {
      await navigator.clipboard.writeText(draft);
      onToast?.('Copied your message draft');
    } catch {
      onToast?.('Could not copy automatically. Please select and copy your message.');
    }
  };

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) errors.name = 'Please enter your name (2+ characters).';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (subject.trim().length < 3) errors.subject = 'Please add a short subject (3+ characters).';
    if (!message.trim() || message.trim().length < 10) {
      errors.message = 'Please write at least a short sentence (10+ characters).';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormStatus('error');
      setStatusBanner('Check the highlighted fields and try again.');
      return;
    }

    setFormStatus('submitting');
    setStatusBanner(null);

    try {
      const result = await submitContactInquiry({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        scope: `${inquiryType} · ${timeline}`,
        message: message.trim(),
      });
      setServerReceiptMessage(result.message);
      setFormStatus('success');
    } catch (err) {
      setFormStatus('error');
      setStatusBanner(
        err instanceof Error ? err.message : 'Could not send right now. Please email directly.'
      );
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setTimeline('Flexible');
    setMessage('');
    setFieldErrors({});
    setFormStatus('idle');
    setStatusBanner(null);
    setServerReceiptMessage('');
  };

  return (
    <section
      id="contact"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
            Contact
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
            Get in touch.
          </h2>
          <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
            {profile.availability}. Send me a quick message below or email me directly.
          </p>
        </div>

        <div className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--paper)] border border-[var(--line)] text-xs font-mono shrink-0">
          <Clock className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
          <span className="tabular-nums font-semibold text-[var(--navy)]">
            {nagaClock.formatted} PHT
          </span>
          <span className="text-[var(--muted)]">·</span>
          <span className={nagaClock.online ? 'text-[var(--success)]' : 'text-[var(--muted)]'}>
            {nagaClock.label}
          </span>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Direct Details & Links */}
        <ScrollReveal delay={0.04} className="lg:col-span-5 space-y-4">
          <div className="bento-card p-5 sm:p-6 space-y-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                Email
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-mono text-sm font-medium text-[var(--navy)] hover:text-[var(--accent-ink)] transition-colors break-all"
                >
                  {profile.email}
                </a>
                <div className="flex items-center gap-1.5">
                  <a
                    href={buildGmailComposeUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--accent)]/12 border border-[var(--accent)]/35 text-[var(--accent-ink)] hover:bg-[var(--accent)]/20 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Gmail</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] cursor-pointer transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3.5 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-mono tabular-nums text-[var(--muted)]">{profile.phone}</span>
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)] hover:underline"
                >
                  <span>Resume (PDF)</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="bento-card p-4 sm:p-5 divide-y divide-[var(--line)]">
            {socialLinks.map((link) =>
              link.url ? (
                <a
                  key={link.label}
                  href={link.url}
                  target={link.url.startsWith('http') ? '_blank' : undefined}
                  rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="min-h-[46px] py-3 flex items-center justify-between gap-4 group text-sm"
                >
                  <span className="font-medium text-[var(--navy)] group-hover:text-[var(--accent-ink)] transition-colors">
                    {link.label}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <span className="font-mono">{link.handle}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:text-[var(--accent-ink)] transition-colors" />
                  </span>
                </a>
              ) : (
                <div
                  key={link.label}
                  className="min-h-[46px] py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="font-medium text-[var(--muted)]">{link.label}</span>
                  <span className="font-mono text-xs text-[var(--muted)] opacity-80">
                    {link.handle}
                  </span>
                </div>
              )
            )}
          </div>
        </ScrollReveal>

        {/* Right Column: Contact Form Card */}
        <ScrollReveal delay={0.08} className="lg:col-span-7">
          <div className="bento-card p-6 sm:p-7">
            {formStatus === 'success' ? (
              <div role="status" className="py-6 space-y-5">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--success)] text-white">
                  <Check className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-[var(--navy)]">Message sent</h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    Thanks, <span className="font-semibold text-[var(--navy)]">{name}</span>.{' '}
                    {serverReceiptMessage}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[40px] px-5 py-2 rounded-full text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
                  <h3 className="text-lg font-bold text-[var(--navy)]">Send a message</h3>
                  {savedProjects.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAttachShortlist}
                      className="min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent)]/12 border border-[var(--accent)]/35 text-[var(--accent-ink)] text-xs font-semibold hover:bg-[var(--accent)]/20 transition-colors cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Attach Shortlist ({savedProjects.length})</span>
                    </button>
                  )}
                </div>

                {formStatus === 'error' && statusBanner && (
                  <div
                    role="alert"
                    className="space-y-2.5 p-3.5 rounded-[12px] bg-[var(--error)]/10 border border-[var(--error)]/40 text-xs text-[var(--error)]"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{statusBanner}</span>
                    </div>
                    {Object.keys(fieldErrors).length === 0 && (
                      <div className="flex flex-wrap items-center gap-2 pl-6">
                        <a
                          href={buildGmailComposeUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[30px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--paper)] border border-[var(--line-strong)] text-[var(--navy)] font-semibold hover:border-[var(--accent)] transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Open in Gmail</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyDraft}
                          className="min-h-[30px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--paper)] border border-[var(--line)] text-[var(--navy)] font-medium hover:border-[var(--line-strong)] transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy draft</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--navy)]">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      disabled={formStatus === 'submitting'}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-[12px] text-sm bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                    />
                    {fieldErrors.name && (
                      <p className="text-[11px] text-[var(--error)]">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[var(--navy)]">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      disabled={formStatus === 'submitting'}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-[12px] text-sm bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] text-[var(--error)]">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[var(--navy)]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    disabled={formStatus === 'submitting'}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (fieldErrors.subject) setFieldErrors((p) => ({ ...p, subject: undefined }));
                    }}
                    placeholder="Internship inquiry, collaboration, or question"
                    className="w-full px-3.5 py-2.5 rounded-[12px] text-sm bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                  />
                  {fieldErrors.subject && (
                    <p className="text-[11px] text-[var(--error)]">{fieldErrors.subject}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[var(--navy)]">Topic</span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Game Development', 'Web & Interactive', '3D Modelling', 'General'].map(
                        (scope) => {
                          const active = inquiryType === scope;
                          return (
                            <button
                              key={scope}
                              type="button"
                              onClick={() => setInquiryType(scope)}
                              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                                  : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                              }`}
                            >
                              {scope}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[var(--navy)]">Timeline</span>
                    <div className="flex flex-wrap gap-1.5">
                      {TIMELINES.map((t) => {
                        const active = timeline === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTimeline(t)}
                            className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                                : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[var(--navy)]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    disabled={formStatus === 'submitting'}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: undefined }));
                    }}
                    placeholder="What are you working on?"
                    className="w-full px-3.5 py-2.5 rounded-[12px] text-sm bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] resize-y transition-colors"
                  />
                  {fieldErrors.message && (
                    <p className="text-[11px] text-[var(--error)]">{fieldErrors.message}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <span>Prefer email directly?</span>
                    <a
                      href={buildGmailComposeUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)] hover:underline"
                    >
                      <span>Open in Gmail</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer disabled:opacity-60 shadow-[0_10px_22px_-10px_rgba(var(--accent-rgb),0.55)]"
                  >
                    {formStatus === 'submitting' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
