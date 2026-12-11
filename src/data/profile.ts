import { siteConfig } from '@/config/env';

export interface SocialLinkItem {
  id: 'github' | 'linkedin' | 'leetcode' | 'email';
  label: string;
  handle: string;
  href: string;
}

export interface ProfileMetric {
  label: string;
  value: string;
  detail: string;
}

export const profileData = {
  name: 'Keerthan Y.U.',
  fullNameUppercase: 'KEERTHAN Y.U.',
  availabilityBadge: 'OPEN TO INTERNSHIPS & COLLABORATIONS',
  headlineLines: ['ENGINEERING IDEAS', 'INTO INTELLIGENT', 'EXPERIENCES.'] as const,
  roles: [
    'Software Engineering Student',
    'AI/ML Builder',
    'Competitive Programmer',
    'Full-Stack & IoT Developer',
  ],
  designation: 'Software Engineering Student | AI/ML Builder | Competitive Programmer',
  institution: 'Cambridge Institute of Technology, Bengaluru',
  degree: 'B.E. in Computer Science and Engineering',
  cgpa: '9.61',
  expectedGraduation: '2028',
  currentRole: 'AI/ML Trainee — Samsung Innovation Campus (2026)',
  location: 'Bengaluru, India',
  email: 'keerthanyu88@gmail.com',
  portfolioUrl: 'https://keerthanyu.github.io',
  resumeUrl: siteConfig.resumeUrl,
  heroIntro:
    "I'm a Computer Science student passionate about building practical AI/ML systems, intelligent applications, scalable full-stack products, and efficient algorithmic solutions.",
  aboutParagraphs: [
    "I'm a Computer Science and Software Engineering undergraduate (9.61 CGPA) at Cambridge Institute of Technology, Bengaluru, focused on turning complex technical ideas into resilient, real-world software.",
    'Selected for the Samsung Innovation Campus (AIML) program, my work spans applied machine learning, generative AI workflows, full-stack Node/React architectures, real-time IoT telemetry with TinyML, and algorithmic problem solving.',
    'I enjoy transforming concepts into production-oriented applications, collaborating in hackathons like PulseX / GDG on Campus, and sharpening data structures and systems fundamentals.',
  ],
  metrics: [
    {
      label: 'Academic Standing',
      value: '9.61',
      detail: 'CGPA • B.E. CSE (2028)',
    },
    {
      label: 'Program Selection',
      value: 'SIC ’26',
      detail: 'Samsung Innovation Campus AI/ML',
    },
    {
      label: 'Primary Focus',
      value: 'AI + Full-Stack',
      detail: 'Applied ML, Backend & Real-Time IoT',
    },
    {
      label: 'Core Languages',
      value: 'Java · Py · C++',
      detail: 'DSA, Systems & ML Ecosystem',
    },
  ] satisfies ProfileMetric[],
  socialLinks: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/KeerthanYU',
      href: 'https://github.com/KeerthanYU',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'linkedin.com/in/keerthanyu',
      href: 'https://www.linkedin.com/in/keerthanyu',
    },
    {
      id: 'leetcode',
      label: 'LeetCode',
      handle: 'leetcode.com/u/Keerthan_Y_U',
      href: 'https://leetcode.com/u/Keerthan_Y_U/',
    },
    {
      id: 'email',
      label: 'Email',
      handle: 'keerthanyu88@gmail.com',
      href: 'mailto:keerthanyu88@gmail.com',
    },
  ] satisfies SocialLinkItem[],
};
