export interface TimelineEntry {
  id: string;
  index: string;
  period: string;
  category: 'Experience' | 'Education' | 'Community & Hackathons';
  title: string;
  organization: string;
  location?: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  area: string;
  status: string;
  description: string;
  skillsCovered: string[];
  credentialUrl?: string | null;
}

export const timelineEntries: TimelineEntry[] = [
  {
    id: 'sic-2026',
    index: '01',
    period: '2026 — Present',
    category: 'Experience',
    title: 'AI/ML Trainee — Samsung Innovation Campus (SIC)',
    organization: 'Samsung Innovation Campus • Artificial Intelligence & Machine Learning',
    location: 'Bengaluru, India',
    summary:
      'Selected participant in the Samsung Innovation Campus AIML track after completing competitive entrance and preparation assessments.',
    highlights: [
      'Training across supervised/unsupervised machine learning workflows, model evaluation, and Python data science tooling.',
      'Hands-on exposure to Generative AI workflows, Hugging Face APIs, Google Gemini APIs, and CLI-assisted AI development.',
      'Strengthened core C and Python algorithmic problem-solving, output prediction, and applied AI/ML engineering practices.',
    ],
    tags: ['Python', 'Machine Learning', 'Generative AI', 'Gemini API', 'Hugging Face'],
  },
  {
    id: 'cit-cse',
    index: '02',
    period: '2024 — 2028 (Expected)',
    category: 'Education',
    title: 'B.E. in Computer Science and Engineering',
    organization: 'Cambridge Institute of Technology',
    location: 'Bengaluru, India',
    summary:
      'Maintaining a strong 9.61 CGPA while balancing core systems coursework, applied AI research, and full-stack software development.',
    highlights: [
      'Core Coursework: Data Structures & Algorithms, Design & Analysis of Algorithms, Operating Systems, DBMS, and Computer Networks.',
      'Systems & Theory: Cryptography, Digital Logic, Object-Oriented Programming, and Probability & Statistics.',
      'Current technical focus: Java-based DSA mastery, backend architecture, and production-ready AI engineering.',
    ],
    tags: ['CGPA: 9.61', 'DSA & DAA', 'Operating Systems', 'DBMS', 'Cryptography'],
  },
  {
    id: 'hackathons-oss',
    index: '03',
    period: 'Ongoing',
    category: 'Community & Hackathons',
    title: 'Hackathons, Collaborative Building & Open Source',
    organization: 'PulseX / GDG on Campus / Independent Engineering',
    summary:
      'Rapidly prototyping and shipping end-to-end applications across smart campus AI, real-time IoT health telemetry, and full-stack recruitment tools.',
    highlights: [
      'Built CampusPulse in the PulseX / GDG on Campus hackathon ecosystem using Firebase and Google Gemini API.',
      'Practicing clean Git/GitHub collaboration workflows, modular feature architectures, and incremental refactoring.',
      'Exploring open-source ecosystems and preparing foundational skills toward Google Summer of Code (GSoC) participation.',
    ],
    tags: ['GDG on Campus', 'PulseX', 'Git Workflows', 'Open Source', 'GSoC Exploration'],
  },
];

export const certifications: CertificationItem[] = [
  {
    id: 'cert-python-ds',
    title: 'Python Libraries for Data Science',
    area: 'Data Engineering & Scientific Computing',
    status: 'Completed Training',
    description:
      'Practical proficiency in vectorized array computing, dataframe pipelines, exploratory analysis, and visualization workflows.',
    skillsCovered: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
    credentialUrl: null,
  },
  {
    id: 'cert-git',
    title: 'Git & Collaborative Version Control',
    area: 'Software Engineering Workflow',
    status: 'Completed Training',
    description:
      'Branching models, pull-request collaboration, conflict resolution, and clean repository history practices for team builds.',
    skillsCovered: ['Git', 'GitHub', 'Branching', 'Release Hygiene'],
    credentialUrl: null,
  },
  {
    id: 'cert-cpp',
    title: 'C++ Programming & Algorithmic Foundations',
    area: 'Systems & Competitive Programming',
    status: 'Completed Training',
    description:
      'Memory-aware programming, object-oriented design, and STL data structures applied to competitive programming and graph algorithms.',
    skillsCovered: ['C++', 'STL', 'Pointers & Memory', 'Algorithmic Complexity'],
    credentialUrl: null,
  },
  {
    id: 'cert-js-genai',
    title: 'JavaScript & Hands-On Generative AI Tooling',
    area: 'Web Engineering & Applied AI',
    status: 'Completed Training',
    description:
      'Modern asynchronous JavaScript, API integration, and building prompt-driven full-stack interfaces with Gemini and Hugging Face APIs.',
    skillsCovered: ['JavaScript', 'REST APIs', 'Gemini APIs', 'CLI AI Tooling'],
    credentialUrl: null,
  },
];
