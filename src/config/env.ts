export interface SiteEnvConfig {
  basePath: string;
  resumeUrl: string;
  githubUsername: string;
  leetcodeUsername: string;
  leetcodeApiUrl: string | null;
  formspreeEndpoint: string | null;
  emailjs: {
    serviceId: string | null;
    templateId: string | null;
    publicKey: string | null;
  };
}

const cleanEnv = (value: string | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : null;
};

const basePath = import.meta.env.BASE_URL || '/';
const configuredResumePath = cleanEnv(import.meta.env.VITE_RESUME_PATH) ?? 'resume.pdf';

export const siteConfig: SiteEnvConfig = {
  basePath,
  resumeUrl: configuredResumePath.startsWith('http')
    ? configuredResumePath
    : `${basePath.replace(/\/$/, '')}/${configuredResumePath.replace(/^\//, '')}`,
  githubUsername: cleanEnv(import.meta.env.VITE_GITHUB_USERNAME) ?? 'KeerthanYU',
  leetcodeUsername: cleanEnv(import.meta.env.VITE_LEETCODE_USERNAME) ?? 'Keerthan_Y_U',
  leetcodeApiUrl: cleanEnv(import.meta.env.VITE_LEETCODE_API_URL),
  formspreeEndpoint: cleanEnv(import.meta.env.VITE_FORMSPREE_ENDPOINT),
  emailjs: {
    serviceId: cleanEnv(import.meta.env.VITE_EMAILJS_SERVICE_ID),
    templateId: cleanEnv(import.meta.env.VITE_EMAILJS_TEMPLATE_ID),
    publicKey: cleanEnv(import.meta.env.VITE_EMAILJS_PUBLIC_KEY),
  },
};

export const isContactIntegrationConfigured = (): boolean => {
  const hasFormspree = Boolean(siteConfig.formspreeEndpoint);
  const hasEmailJs = Boolean(
    siteConfig.emailjs.serviceId &&
      siteConfig.emailjs.templateId &&
      siteConfig.emailjs.publicKey
  );
  return hasFormspree || hasEmailJs;
};
