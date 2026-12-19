import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowUpRight, Check, Copy, Loader2, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { submitContactInquiry } from '../lib/portfolioService';
import { ScrollReveal } from './ScrollReveal';

interface FieldErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function Contact() {
  const { data } = usePortfolio();
  const profile = data.profile;
  const socialLinks = data.socialLinks;

  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [inquiryType, setInquiryType] = useState('Game Development');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [serverReceiptMessage, setServerReceiptMessage] = useState<string>('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (!name.trim()) {
      errors.name = 'Name is required.';
    } else if (name.trim().length < 2) {
      errors.name = 'Please enter at least 2 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address (e.g. name@studio.com).';
    }

    if (!subject.trim()) {
      errors.subject = 'Subject is required.';
    } else if (subject.trim().length < 3) {
      errors.subject = 'Please add a short subject line (at least 3 characters).';
    }

    if (!message.trim()) {
      errors.message = 'Message is required.';
    } else if (message.trim().length < 10) {
      errors.message = 'Please share a bit more detail (at least 10 characters).';
    }

    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormStatus('error');
      setStatusBanner('Please review the highlighted fields before submitting.');
      return;
    }

    setFormStatus('submitting');
    setStatusBanner(null);

    try {
      const result = await submitContactInquiry({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        scope: inquiryType,
        message: message.trim(),
      });
      setServerReceiptMessage(result.message);
      setFormStatus('success');
    } catch (err) {
      setFormStatus('error');
      setStatusBanner(
        err instanceof Error
          ? err.message
          : 'Unable to submit inquiry right now. Please email directly.'
      );
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setFieldErrors({});
    setFormStatus('idle');
    setStatusBanner(null);
    setServerReceiptMessage('');
  };

  return (
    <section id="contact" className="py-20 sm:py-24 lg:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column: Direct contact & links */}
          <ScrollReveal className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#8A8680] tabular-nums">05</span>
                <span className="text-xs font-medium text-[#E5A93C] tracking-wide">Contact</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-normal leading-[1.08] tracking-[-0.02em] text-[#F3F1ED]">
                Let&apos;s build something <em className="italic text-[#E5A93C]">enduring.</em>
              </h2>
              <p className="text-[15px] text-[#A8A49C] leading-[1.68] max-w-md">
                {profile.availability}. Reach out directly for gameplay engineering, interactive web
                experiences, or technical art collaborations.
              </p>
            </div>

            {/* Direct contact card */}
            <div className="p-5 rounded-xl bg-[#121215] border border-white/[0.08] space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs text-[#8A8680]">Direct Email</p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-sm text-[#F3F1ED] hover:text-[#E5A93C] transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                  >
                    {profile.email}
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-white/[0.12] text-[#F3F1ED] hover:border-[#E5A93C]/50 hover:text-[#E5A93C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E5A93C]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#A8A49C]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-mono tabular-nums text-[#A8A49C]">{profile.phone}</span>
                {profile.resumeUrl && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#E5A93C] hover:text-[#F0B84F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                  >
                    <span>Download Resume (PDF)</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Clean social links index with graceful placeholder handling */}
            <div className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
              {socialLinks.map((link) =>
                link.url ? (
                  <a
                    key={link.label}
                    href={link.url}
                    target={link.url.startsWith('http') ? '_blank' : undefined}
                    rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="min-h-[48px] py-3.5 flex items-center justify-between gap-4 group text-sm hover:text-[#E5A93C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] rounded-sm"
                  >
                    <span className="font-medium text-[#F3F1ED] group-hover:text-[#E5A93C] transition-colors">
                      {link.label}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-[#A8A49C]">
                      <span className="font-mono">{link.handle}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#8A8680] group-hover:text-[#E5A93C] transition-colors" />
                    </span>
                  </a>
                ) : (
                  <div
                    key={link.label}
                    className="min-h-[48px] py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="font-medium text-[#A8A49C]">{link.label}</span>
                    <span className="font-mono text-xs text-[#8A8680]">{link.handle}</span>
                  </div>
                )
              )}
            </div>
          </ScrollReveal>

          {/* Right column: Validated interactive inquiry form wired to /api/contact */}
          <ScrollReveal delay={0.1} className="lg:col-span-7">
            <div className="p-6 sm:p-8 lg:p-10 rounded-xl bg-[#111114] border border-white/[0.09]">
              {formStatus === 'success' ? (
                <div role="status" className="py-8 space-y-6">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#E5A93C]/15 text-[#E5A93C]">
                    <Check className="w-5 h-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-sans text-xl font-semibold text-[#F3F1ED]">
                      Inquiry Received
                    </h3>
                    <p className="text-sm text-[#A8A49C] leading-relaxed max-w-lg">
                      Thank you, <span className="text-[#F3F1ED] font-medium">{name}</span>.{' '}
                      {serverReceiptMessage}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#0A0A0B] border border-white/[0.08] space-y-2 text-xs">
                    <div className="flex justify-between gap-4">
                      <span className="text-[#8A8680]">From</span>
                      <span className="text-[#F3F1ED] font-mono">{email}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#8A8680]">Scope</span>
                      <span className="text-[#E5A93C]">{inquiryType}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#8A8680]">Subject</span>
                      <span className="text-[#F3F1ED] text-right">{subject}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#F3F1ED] text-[#0A0A0B] rounded-md hover:bg-[#E5A93C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-white/[0.08]">
                    <h3 className="font-sans text-lg font-semibold tracking-[-0.015em] text-[#F3F1ED]">
                      Project Inquiry
                    </h3>
                    <span className="text-xs text-[#8A8680]">Direct Backend Submission</span>
                  </div>

                  {formStatus === 'error' && statusBanner && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 p-3 rounded-md bg-[#F26D5B]/10 border border-[#F26D5B]/30 text-xs text-[#F26D5B]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{statusBanner}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-xs font-medium text-[#A8A49C]">
                        Name <span className="text-[#E5A93C]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        disabled={formStatus === 'submitting'}
                        aria-invalid={Boolean(fieldErrors.name)}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                        }}
                        placeholder="Your name"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#0A0A0B] border rounded-md text-[#F3F1ED] placeholder:text-[#8A8680] focus:outline-none transition-colors disabled:opacity-60 ${
                          fieldErrors.name
                            ? 'border-[#F26D5B]/70 focus:border-[#F26D5B]'
                            : 'border-white/[0.12] focus:border-[#E5A93C]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="text-[11px] text-[#F26D5B]">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-xs font-medium text-[#A8A49C]">
                        Email <span className="text-[#E5A93C]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        disabled={formStatus === 'submitting'}
                        aria-invalid={Boolean(fieldErrors.email)}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="you@studio.com"
                        className={`w-full px-3.5 py-2.5 text-sm bg-[#0A0A0B] border rounded-md text-[#F3F1ED] placeholder:text-[#8A8680] focus:outline-none transition-colors disabled:opacity-60 ${
                          fieldErrors.email
                            ? 'border-[#F26D5B]/70 focus:border-[#F26D5B]'
                            : 'border-white/[0.12] focus:border-[#E5A93C]'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="text-[11px] text-[#F26D5B]">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-subject" className="block text-xs font-medium text-[#A8A49C]">
                      Subject <span className="text-[#E5A93C]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={subject}
                      disabled={formStatus === 'submitting'}
                      aria-invalid={Boolean(fieldErrors.subject)}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        if (fieldErrors.subject) {
                          setFieldErrors((p) => ({ ...p, subject: undefined }));
                        }
                      }}
                      placeholder="Gameplay programmer internship, Unity prototype, or web build..."
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#0A0A0B] border rounded-md text-[#F3F1ED] placeholder:text-[#8A8680] focus:outline-none transition-colors disabled:opacity-60 ${
                        fieldErrors.subject
                          ? 'border-[#F26D5B]/70 focus:border-[#F26D5B]'
                          : 'border-white/[0.12] focus:border-[#E5A93C]'
                      }`}
                    />
                    {fieldErrors.subject && (
                      <p className="text-[11px] text-[#F26D5B]">{fieldErrors.subject}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-[#A8A49C]">Scope</span>
                    <div className="flex flex-wrap gap-2">
                      {['Game Development', 'Web & Interactive', 'Technical Art', 'General'].map(
                        (scope) => {
                          const active = inquiryType === scope;
                          return (
                            <button
                              key={scope}
                              type="button"
                              disabled={formStatus === 'submitting'}
                              onClick={() => setInquiryType(scope)}
                              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                                active
                                  ? 'bg-[#E5A93C] text-[#0A0A0B] border-[#E5A93C]'
                                  : 'bg-[#0A0A0B] text-[#A8A49C] border-white/[0.12] hover:text-[#F3F1ED] hover:border-white/25'
                              }`}
                            >
                              {scope}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#A8A49C]"
                    >
                      Message <span className="text-[#E5A93C]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      disabled={formStatus === 'submitting'}
                      aria-invalid={Boolean(fieldErrors.message)}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldErrors.message) {
                          setFieldErrors((p) => ({ ...p, message: undefined }));
                        }
                      }}
                      placeholder="Share timeline, platform targets, or project goals..."
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#0A0A0B] border rounded-md text-[#F3F1ED] placeholder:text-[#8A8680] focus:outline-none transition-colors resize-y disabled:opacity-60 ${
                        fieldErrors.message
                          ? 'border-[#F26D5B]/70 focus:border-[#F26D5B]'
                          : 'border-white/[0.12] focus:border-[#E5A93C]'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="text-[11px] text-[#F26D5B]">{fieldErrors.message}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#8A8680]">
                      Validated server-side via /api/contact with private credential isolation.
                    </p>
                    <button
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#E5A93C] text-[#0A0A0B] text-xs font-semibold rounded-md hover:bg-[#F0B84F] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      {formStatus === 'submitting' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Inquiry</span>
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
      </div>
    </section>
  );
}
