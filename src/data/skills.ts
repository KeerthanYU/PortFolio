export type ProficiencyLevel = 'Hands-On' | 'Experienced' | 'Project-Built' | 'Exploring';

export interface SkillItem {
  name: string;
  level: ProficiencyLevel;
  note: string;
  iconKey: string;
}

export interface SkillCategory {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  accent: 'cyan' | 'violet' | 'blue' | 'slate';
  items: SkillItem[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages',
    index: '01',
    title: 'Programming Languages',
    subtitle: 'Core languages used across DSA, backend services, ML scripting, and systems coursework.',
    accent: 'cyan',
    items: [
      {
        name: 'Java',
        level: 'Hands-On',
        note: 'Primary DSA & OOP language for structured problem solving',
        iconKey: 'java',
      },
      {
        name: 'Python',
        level: 'Hands-On',
        note: 'AI/ML pipelines, Scikit-learn modeling, and rapid prototyping',
        iconKey: 'python',
      },
      {
        name: 'C++',
        level: 'Experienced',
        note: 'STL-driven competitive programming and graph algorithms',
        iconKey: 'cpp',
      },
      {
        name: 'JavaScript',
        level: 'Hands-On',
        note: 'Full-stack React frontends, Express backends, and async APIs',
        iconKey: 'javascript',
      },
      {
        name: 'SQL',
        level: 'Experienced',
        note: 'Relational schema design, joins, and query optimization',
        iconKey: 'sql',
      },
      {
        name: 'C',
        level: 'Experienced',
        note: 'Foundational systems logic, memory concepts, and SIC prep',
        iconKey: 'c',
      },
      {
        name: 'HTML5 & CSS3',
        level: 'Hands-On',
        note: 'Semantic document structure and responsive layout systems',
        iconKey: 'html',
      },
    ],
  },
  {
    id: 'aiml',
    index: '02',
    title: 'AI / ML & Data Science',
    subtitle: 'Applied machine learning, data analysis, and generative AI orchestration.',
    accent: 'violet',
    items: [
      {
        name: 'Google Gemini & Groq APIs',
        level: 'Hands-On',
        note: 'Structured question generation, smart helpdesks, and evaluation',
        iconKey: 'gemini',
      },
      {
        name: 'NumPy & Pandas',
        level: 'Hands-On',
        note: 'Feature engineering, matrix operations, and dataset cleaning',
        iconKey: 'pandas',
      },
      {
        name: 'Scikit-learn & Random Forest',
        level: 'Hands-On',
        note: 'Classical ML pipelines, classification, and metric evaluation',
        iconKey: 'sklearn',
      },
      {
        name: 'Hugging Face APIs',
        level: 'Experienced',
        note: 'Inference endpoints and NLP workflows explored via SIC',
        iconKey: 'huggingface',
      },
      {
        name: 'Matplotlib',
        level: 'Experienced',
        note: 'Model diagnostics and exploratory distribution plots',
        iconKey: 'matplotlib',
      },
      {
        name: 'PyTorch & TensorFlow',
        level: 'Exploring',
        note: 'Deep learning architectures and multimodal research experimentation',
        iconKey: 'pytorch',
      },
    ],
  },
  {
    id: 'fullstack-platforms',
    index: '03',
    title: 'Full-Stack, Cloud & Tooling',
    subtitle: 'Frameworks, databases, real-time IoT stacks, and developer workflow tools.',
    accent: 'blue',
    items: [
      {
        name: 'React + Vite',
        level: 'Hands-On',
        note: 'Component-driven web interfaces with modular state architecture',
        iconKey: 'react',
      },
      {
        name: 'Node.js & Express.js',
        level: 'Hands-On',
        note: 'RESTful backend services, JWT auth, and PDF/DOCX processing',
        iconKey: 'nodejs',
      },
      {
        name: 'Firebase (RTDB, Auth, FCM)',
        level: 'Hands-On',
        note: 'Real-time telemetry streams, Google Auth, and push alerts',
        iconKey: 'firebase',
      },
      {
        name: 'MongoDB & MySQL',
        level: 'Experienced',
        note: 'Document and relational persistence for full-stack apps',
        iconKey: 'mongodb',
      },
      {
        name: 'Flutter & Riverpod',
        level: 'Project-Built',
        note: 'Pure Riverpod feature-based mobile architecture in NeuroGuard',
        iconKey: 'flutter',
      },
      {
        name: 'Git & GitHub',
        level: 'Hands-On',
        note: 'Collaborative branching, PR workflows, and incremental refactoring',
        iconKey: 'git',
      },
      {
        name: 'ESP32 & TinyML',
        level: 'Project-Built',
        note: 'Edge physiological telemetry & seizure-risk inference integration',
        iconKey: 'chip',
      },
      {
        name: 'Oracle DB, Streamlit, NetBeans',
        level: 'Exploring',
        note: 'Database coursework, quick ML UIs, and Java IDE tooling',
        iconKey: 'tools',
      },
    ],
  },
  {
    id: 'cs-foundations',
    index: '04',
    title: 'Computer Science Foundations',
    subtitle: 'Academic theory and algorithmic rigor backing every engineering decision.',
    accent: 'slate',
    items: [
      {
        name: 'Data Structures & Algorithms',
        level: 'Hands-On',
        note: 'Trees, graphs, dynamic programming, sliding window, and complexity tuning',
        iconKey: 'dsa',
      },
      {
        name: 'Design & Analysis of Algorithms',
        level: 'Experienced',
        note: 'Greedy strategies, shortest-path modeling, and asymptotic bounds',
        iconKey: 'daa',
      },
      {
        name: 'Operating Systems & Networks',
        level: 'Experienced',
        note: 'Processes, scheduling, memory management, and protocol layers',
        iconKey: 'os',
      },
      {
        name: 'Database Management Systems',
        level: 'Experienced',
        note: 'Normalization, ACID transactions, indexing, and ER modeling',
        iconKey: 'dbms',
      },
      {
        name: 'Cryptography & Digital Logic',
        level: 'Experienced',
        note: 'Symmetric/asymmetric primitives, hashing, and hardware logic gates',
        iconKey: 'crypto',
      },
      {
        name: 'Probability & Statistics',
        level: 'Experienced',
        note: 'Statistical distributions, hypothesis framing, and ML foundations',
        iconKey: 'stats',
      },
    ],
  },
];
