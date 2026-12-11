import React, { Suspense, lazy, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Mail, MapPin, Send } from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { SiLeetcode } from 'react-icons/si';
import { profileData } from '@/data/profile';
import { isContactIntegrationConfigured } from '@/config/env';
import {
  submitContactMessage,
  validateContactForm,
  type ContactPayload,
} from '@/services/contactService';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MagneticButton } from '@/components/ui/Button';
import type { DeviceCapabilities } from '@/hooks/useDeviceCapabilities';

const ContactScene = lazy(() =>
  import('@/components/three/ContactScene').then((mod) => ({ default: mod.ContactScene }))
);

interface ContactProps {
  capabilities: DeviceCapabilities;
}

export const Contact: React.FC<ContactProps> = ({ capabilities }) => {
  const [form, setForm] = useState<ContactPayload>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactPayload, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const integrationReady = isContactIntegrationConfigured();

  const handleChange = (field: keyof ContactPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profileData.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(form.subject.trim() || 'Portfolio Inquiry');
    const body = encodeURIComponent(
      `Hi Keerthan,\n\n${form.message.trim() || ''}\n\nBest,\n${form.name.trim()} (${form.email.trim()})`
    );
    return `mailto:${profileData.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateContactForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus(null);
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await submitContactMessage(form);
      if (res.ok) {
        setStatus({ type: 'success', text: res.message });
        setForm({ name: '', email: '', subject: '', message: '' });
      } else if (res.unconfigured) {
        setStatus({ type: 'info', text: res.message });
      } else {
        setStatus({ type: 'error', text: res.message });
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to submit message. Please email directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SectionWrapper id="contact" className="pb-28">
      <SectionHeading
        index="07"
        eyebrow="Initiate Collaboration"
        title="Have an Interesting Idea? Let's Build Something."
        accentWord="Build Something"
        description="I'm always interested in connecting with developers, collaborating on meaningful projects, exploring internship opportunities, and discussing technology."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Direct Channels + Interactive 3D Globe Visual */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 lg:col-span-5"
        >
          <div className="panel-surface relative h-64 overflow-hidden rounded-3xl sm:h-72">
            <Suspense fallback={null}>
              <ContactScene
                isMobile={capabilities.isMobile}
                reducedMotion={capabilities.prefersReducedMotion}
                supportsWebGL={capabilities.supportsWebGL}
              />
            </Suspense>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/[0.06] bg-[#030303]/75 px-5 py-3 backdrop-blur-md">
              <span className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
                <MapPin size={13} className="text-cyan-400" />
                {profileData.location}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">
                IST (UTC+5:30)
              </span>
            </div>
          </div>

          <div className="panel-surface space-y-4 rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <a
                href={`mailto:${profileData.email}`}
                className="group inline-flex items-center gap-2.5 text-sm font-medium text-[#F8FAFC] transition hover:text-cyan-300"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan-400">
                  <Mail size={16} />
                </span>
                <span>{profileData.email}</span>
              </a>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                aria-label="Copy email address"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
              >
                {copiedEmail ? (
                  <>
                    <Check size={12} className="text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={12} /> Copy
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 border-t border-white/[0.08] pt-4">
              <a
                href="https://github.com/KeerthanYU"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#030303]/70 py-3 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
              >
                <FaGithub size={16} />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/keerthanyu"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#030303]/70 py-3 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
              >
                <FaLinkedinIn size={16} />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://leetcode.com/u/Keerthan_Y_U/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#030303]/70 py-3 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
              >
                <SiLeetcode size={16} />
                <span>LeetCode</span>
              </a>
            </div>
          </div>
        </motion.div>

        {/* Right: Validated Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="lg:col-span-7"
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            className="panel-surface flex h-full flex-col justify-between rounded-3xl p-6 sm:p-8"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Send a Direct Message
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  {integrationReady ? 'Provider Configured' : 'Env Setup Optional • Mailto Ready'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/10 bg-[#030303]/85 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-white/10 bg-[#030303]/85 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="Internship opportunity, AI/ML collaboration, or project discussion"
                  className="w-full rounded-xl border border-white/10 bg-[#030303]/85 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Share context about what you're building or exploring..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#030303]/85 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-slate-500 transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                )}
              </div>

              {status && (
                <div
                  role="status"
                  className={`rounded-xl border p-4 text-xs leading-relaxed ${
                    status.type === 'success'
                      ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                      : status.type === 'error'
                        ? 'border-rose-400/35 bg-rose-500/10 text-rose-200'
                        : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-100'
                  }`}
                >
                  <p>{status.text}</p>
                  {status.type === 'info' && (
                    <a
                      href={buildMailtoHref()}
                      className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 underline underline-offset-4 hover:text-white"
                    >
                      Open prefilled draft in your Email client →
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
              <MagneticButton type="submit" variant="primary" disabled={submitting}>
                <Send size={15} />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </MagneticButton>

              <a
                href={buildMailtoHref()}
                className="font-mono text-xs text-slate-400 transition hover:text-cyan-300"
              >
                Or compose directly via mailto
              </a>
            </div>
          </form>
        </motion.div>
      </div>
    </SectionWrapper>
  );
};
