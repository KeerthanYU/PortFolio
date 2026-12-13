import React, { Suspense, lazy, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react';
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
  deferScene?: boolean;
}

export const Contact: React.FC<ContactProps> = ({ capabilities, deferScene = false }) => {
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
      // Clipboard API unavailable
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
    <SectionWrapper id="contact" atmosphere="warm-dark" className="pb-24 sm:pb-28">
      <SectionHeading
        index="07"
        eyebrow="Contact"
        title="Let's Build Something Meaningful."
        accentWord="Meaningful"
        description="Open to software engineering internships, AI/ML collaborations, and thoughtful engineering conversations."
      />

      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-16">
        {/* Left: Direct Channels & Subtle Matte Black-Gold 3D Element */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="flex flex-col justify-between gap-8 lg:col-span-5"
        >
          <div>
            <p className="text-sm leading-relaxed text-[#B8B3AA] sm:text-base">
              Whether you are hiring for engineering internships, building an applied AI system, or want to collaborate on software architecture, feel free to reach out directly.
            </p>

            {/* Hairline Direct Contact Directory */}
            <dl className="mt-8 divide-y divide-[rgba(245,241,232,0.12)] border-y border-[rgba(245,241,232,0.12)]">
              <div className="flex items-center justify-between gap-3 py-4">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${profileData.email}`}
                      className="text-sm font-medium text-[#F5F1E8] transition-colors hover:text-[#C5A46D]"
                    >
                      {profileData.email}
                    </a>
                  </dd>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#B8B3AA] transition-colors hover:text-[#C5A46D]"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={12} className="text-[#C5A46D]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={12} /> Copy
                    </>
                  )}
                </button>
              </div>

              {profileData.socialLinks
                .filter((item) => item.id !== 'email')
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-4">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-sm text-[#B8B3AA]">{item.handle}</dd>
                    </div>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.label}`}
                      className="editorial-link-underline text-xs font-medium text-[#C5A46D]"
                    >
                      <span>Visit</span>
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                ))}
            </dl>
          </div>

          <div className="h-52 w-full sm:h-60">
            {!deferScene && (
              <Suspense fallback={null}>
                <ContactScene
                  isMobile={capabilities.isMobile}
                  reducedMotion={capabilities.prefersReducedMotion}
                  supportsWebGL={capabilities.supportsWebGL}
                />
              </Suspense>
            )}
          </div>
        </motion.div>

        {/* Right: Minimalist Fine-Bottom-Border Editorial Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="lg:col-span-7"
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(245,241,232,0.12)] pb-4">
              <h3 className="font-display text-xl font-medium text-[#F5F1E8]">
                Send a Message
              </h3>
              <span className="font-mono text-[11px] text-[#77736C]">
                {integrationReady
                  ? 'Direct provider active'
                  : 'Mailto fallback active until provider configured'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B8B3AA]"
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
                  placeholder="Your full name"
                  className="mt-2 w-full border-b border-[rgba(245,241,232,0.18)] bg-transparent py-2.5 text-sm text-[#F5F1E8] placeholder:text-[#77736C] transition-colors focus:border-[#C5A46D] focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-2 text-xs text-[#C66B38]">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B8B3AA]"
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
                  placeholder="name@company.com"
                  className="mt-2 w-full border-b border-[rgba(245,241,232,0.18)] bg-transparent py-2.5 text-sm text-[#F5F1E8] placeholder:text-[#77736C] transition-colors focus:border-[#C5A46D] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-2 text-xs text-[#C66B38]">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B8B3AA]"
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
                placeholder="Internship role, project collaboration, or inquiry"
                className="mt-2 w-full border-b border-[rgba(245,241,232,0.18)] bg-transparent py-2.5 text-sm text-[#F5F1E8] placeholder:text-[#77736C] transition-colors focus:border-[#C5A46D] focus:outline-none"
              />
              {errors.subject && (
                <p className="mt-2 text-xs text-[#C66B38]">{errors.subject}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B8B3AA]"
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
                placeholder="Share a brief overview of what we could build together..."
                className="mt-2 w-full resize-none border-b border-[rgba(245,241,232,0.18)] bg-transparent py-2.5 text-sm text-[#F5F1E8] placeholder:text-[#77736C] transition-colors focus:border-[#C5A46D] focus:outline-none"
              />
              {errors.message && (
                <p className="mt-2 text-xs text-[#C66B38]">{errors.message}</p>
              )}
            </div>

            {status && (
              <div
                role="status"
                className={`border-l-2 bg-[#171717] p-4 text-xs leading-relaxed ${
                  status.type === 'success'
                    ? 'border-[#C5A46D] text-[#F5F1E8]'
                    : status.type === 'error'
                      ? 'border-[#C66B38] text-[#F5F1E8]'
                      : 'border-[#C5A46D] text-[#B8B3AA]'
                }`}
              >
                <p>{status.text}</p>
                {status.type === 'info' && (
                  <a
                    href={buildMailtoHref()}
                    className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#C5A46D] underline underline-offset-4 hover:text-[#F5F1E8]"
                  >
                    Open prefilled draft in Mail client →
                  </a>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <MagneticButton type="submit" variant="primary" disabled={submitting}>
                <Send size={14} />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </MagneticButton>

              <a
                href={buildMailtoHref()}
                className="editorial-link-underline text-xs text-[#B8B3AA] hover:text-[#F5F1E8]"
              >
                <span>Or write via mailto</span>
              </a>
            </div>
          </form>
        </motion.div>
      </div>
    </SectionWrapper>
  );
};
