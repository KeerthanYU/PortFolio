import { isContactIntegrationConfigured, siteConfig } from '@/config/env';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResult {
  ok: boolean;
  unconfigured?: boolean;
  provider?: 'formspree' | 'emailjs';
  message: string;
}

export function validateContactForm(payload: ContactPayload): Partial<Record<keyof ContactPayload, string>> {
  const errors: Partial<Record<keyof ContactPayload, string>> = {};
  if (payload.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(payload.email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }
  if (payload.subject.trim().length < 3) {
    errors.subject = 'Please enter a brief subject.';
  }
  if (payload.message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }
  return errors;
}

export async function submitContactMessage(payload: ContactPayload): Promise<ContactResult> {
  if (!isContactIntegrationConfigured()) {
    return {
      ok: false,
      unconfigured: true,
      message:
        'Direct form submission is not configured in environment variables yet (VITE_FORMSPREE_ENDPOINT or VITE_EMAILJS_*). Please use the direct email link below instead.',
    };
  }

  if (siteConfig.formspreeEndpoint) {
    const response = await fetch(siteConfig.formspreeEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to deliver message via Formspree. Please try emailing directly.');
    }

    return {
      ok: true,
      provider: 'formspree',
      message: 'Message delivered. Thank you for reaching out — I will respond shortly.',
    };
  }

  const { serviceId, templateId, publicKey } = siteConfig.emailjs;
  if (serviceId && templateId && publicKey) {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          from_name: payload.name.trim(),
          from_email: payload.email.trim(),
          subject: payload.subject.trim(),
          message: payload.message.trim(),
        },
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to send message via EmailJS. Please verify your configuration or email directly.');
    }

    return {
      ok: true,
      provider: 'emailjs',
      message: 'Message sent successfully via EmailJS. Thank you for connecting!',
    };
  }

  return {
    ok: false,
    unconfigured: true,
    message: 'Email provider configuration is incomplete.',
  };
}
