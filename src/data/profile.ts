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
  availabilityBadge: 'Open to Internships & Collaborations',
  headline: 'Building Intelligent Systems. Engineering Better Solutions.',
  roles: [
    'Software Engineering Student',
    'AI & ML Developer',
    'Competitive Programmer',
  ],
  designation: 'Software Engineering Student / AI & ML Developer / Competitive Programmer',
  institution: 'Cambridge Institute of Technology',
  institutionFull: 'Cambridge Institute of Technology, Bengaluru',
  degree: 'B.E. in Computer Science and Engineering',
  cgpa: '9.61',
  expectedGraduation: '2028',
  currentRole: 'AI/ML Trainee — Samsung Innovation Campus',
  location: 'Bengaluru, India',
  email: 'keerthanyu88@gmail.com',
  portfolioUrl: 'https://keerthanyu.github.io',
  resumeUrl: siteConfig.resumeUrl,
  heroIntro:
    "I'm a Computer Science student passionate about building practical AI/ML systems, scalable applications, and efficient algorithmic solutions.",
  aboutParagraphs: [
    "I'm a Computer Science and Software Engineering undergraduate (9.61 CGPA) at Cambridge Institute of Technology, Bengaluru, focused on translating complex technical problems into disciplined, maintainable software.",
    'Selected for the Samsung Innovation Campus (AIML) program, my work bridges applied machine learning, generative AI workflows, full-stack Node.js and React engineering, real-time IoT telemetry with TinyML, and algorithmic problem solving.',
    'Outside coursework, I build end-to-end systems in hackathons such as PulseX and GDG on Campus, refine collaborative Git workflows, and prepare toward open-source contributions.',
  ],
  metrics: [
    {
      label: 'Academic Record',
      value: '9.61 CGPA',
      detail: 'B.E. Computer Science & Engineering · Class of 2028',
    },
    {
      label: 'Current Training',
      value: 'SIC ’26',
      detail: 'Samsung Innovation Campus — AI & Machine Learning',
    },
    {
      label: 'Engineering Focus',
      value: 'AI / Systems',
      detail: 'Applied ML, Full-Stack Backends & Real-Time IoT',
    },
    {
      label: 'Primary Languages',
      value: 'Java · Python · C++',
      detail: 'DSA Problem Solving, Backend & ML Tooling',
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
