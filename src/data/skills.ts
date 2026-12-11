export type ProficiencyLevel = 'Core' | 'Applied' | 'Project-Built' | 'Exploring';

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
  items: SkillItem[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'languages',
    index: '01',
    title: 'Programming Languages',
    subtitle: 'Foundational languages across DSA, systems coursework, backend services, and ML pipelines.',
    items: [
      {
        name: 'C',
        level: 'Applied',
        note: 'Systems logic, memory fundamentals, and structured C problem solving',
        iconKey: 'c',
      },
      {
        name: 'C++',
        level: 'Applied',
        note: 'STL containers, graph algorithms, and competitive programming',
        iconKey: 'cpp',
      },
      {
        name: 'Python',
        level: 'Core',
        note: 'Machine learning workflows, data manipulation, and API scripting',
        iconKey: 'python',
      },
      {
        name: 'Java',
        level: 'Core',
        note: 'Primary DSA language, OOP architecture, and interview preparation',
        iconKey: 'java',
      },
      {
        name: 'SQL',
        level: 'Applied',
        note: 'Relational schema design, joins, and MySQL / Oracle querying',
        iconKey: 'sql',
      },
      {
        name: 'HTML',
        level: 'Core',
        note: 'Semantic document architecture and accessible web markup',
        iconKey: 'html',
      },
      {
        name: 'CSS',
        level: 'Core',
        note: 'Responsive grid layouts, editorial typography, and Tailwind CSS',
        iconKey: 'css',
      },
      {
        name: 'JavaScript',
        level: 'Core',
        note: 'Full-stack React interfaces, Express APIs, and asynchronous flows',
        iconKey: 'javascript',
      },
    ],
  },
  {
    id: 'aiml',
    index: '02',
    title: 'AI / ML & Data',
    subtitle: 'Machine learning workflows, scientific computing libraries, and generative AI integrations.',
    items: [
      {
        name: 'PyTorch',
        level: 'Exploring',
        note: 'Neural model experimentation and multimodal research exploration',
        iconKey: 'pytorch',
      },
      {
        name: 'TensorFlow',
        level: 'Exploring',
        note: 'Deep learning architectures and TinyML-adjacent workflows',
        iconKey: 'tensorflow',
      },
      {
        name: 'Gemini API',
        level: 'Core',
        note: 'Context-aware generation in CampusPulse, PrepMate AI, and SIC labs',
        iconKey: 'gemini',
      },
      {
        name: 'Pandas',
        level: 'Core',
        note: 'Tabular preprocessing, feature engineering, and dataset audits',
        iconKey: 'pandas',
      },
      {
        name: 'NumPy',
        level: 'Core',
        note: 'Vectorized numerical arrays and matrix preprocessing',
        iconKey: 'numpy',
      },
      {
        name: 'Matplotlib',
        level: 'Applied',
        note: 'Exploratory distributions and evaluation visualization',
        iconKey: 'matplotlib',
      },
      {
        name: 'Scikit-learn & Hugging Face',
        level: 'Applied',
        note: 'Random Forest baselines, model evaluation, and inference APIs',
        iconKey: 'sklearn',
      },
    ],
  },
  {
    id: 'tools',
    index: '03',
    title: 'Tools & Platforms',
    subtitle: 'Version control, cloud backends, databases, and full-stack development environments.',
    items: [
      {
        name: 'Git',
        level: 'Core',
        note: 'Branch hygiene, pull-request reviews, and incremental refactoring',
        iconKey: 'git',
      },
      {
        name: 'GitHub',
        level: 'Core',
        note: 'Collaborative repositories, issue tracking, and CI workflows',
        iconKey: 'github',
      },
      {
        name: 'Firebase',
        level: 'Core',
        note: 'Realtime Database telemetry, Auth flows, and FCM notifications',
        iconKey: 'firebase',
      },
      {
        name: 'Oracle Database',
        level: 'Exploring',
        note: 'Enterprise relational database concepts and academic SQL labs',
        iconKey: 'sql',
      },
      {
        name: 'VS Code',
        level: 'Core',
        note: 'Primary multi-language IDE, debugging, and CLI AI workflows',
        iconKey: 'vscode',
      },
      {
        name: 'Apache NetBeans',
        level: 'Applied',
        note: 'Java coursework, Swing/OOP assignments, and structured builds',
        iconKey: 'netbeans',
      },
      {
        name: 'React · Node.js · MongoDB',
        level: 'Core',
        note: 'Production-oriented MERN stacks used in PrepMate AI and Hiring Platform',
        iconKey: 'react',
      },
      {
        name: 'Flutter · Riverpod · ESP32',
        level: 'Project-Built',
        note: 'IoT patient telemetry and caregiver alerting in NeuroGuard',
        iconKey: 'flutter',
      },
    ],
  },
  {
    id: 'foundations',
    index: '04',
    title: 'Computer Science Foundations',
    subtitle: 'Core theoretical and systems disciplines underpinning reliable software engineering.',
    items: [
      {
        name: 'Data Structures & Algorithms (DSA)',
        level: 'Core',
        note: 'Trees, graphs, dynamic programming, and sliding-window patterns',
        iconKey: 'dsa',
      },
      {
        name: 'Design & Analysis of Algorithms (DAA)',
        level: 'Applied',
        note: 'Dijkstra shortest-path optimization, greedy proofs, and complexity',
        iconKey: 'daa',
      },
      {
        name: 'Probability & Statistics',
        level: 'Applied',
        note: 'Distributions, expectation, and statistical foundations for ML',
        iconKey: 'stats',
      },
      {
        name: 'Operating Systems',
        level: 'Applied',
        note: 'Concurrency, CPU scheduling, virtual memory, and synchronization',
        iconKey: 'os',
      },
      {
        name: 'Cryptography',
        level: 'Applied',
        note: 'Symmetric/asymmetric ciphers, hashing integrity, and key exchange',
        iconKey: 'crypto',
      },
      {
        name: 'DBMS & Computer Networks',
        level: 'Applied',
        note: 'Normalization, ACID transactions, TCP/IP layers, and REST semantics',
        iconKey: 'network',
      },
    ],
  },
];
