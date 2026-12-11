export type ProjectCategoryFilter =
  | 'All'
  | 'AI & ML'
  | 'Full Stack'
  | 'IoT & Systems'
  | 'Product & Research';

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  tagline: string;
  category: string;
  filterGroup: Exclude<ProjectCategoryFilter, 'All'>;
  featured?: boolean;
  description: string;
  problemSolved: string;
  implementationHighlights: string[];
  stack: string[];
  /**
   * Configure verified public repository and live deployment URLs here.
   * Leave null when unavailable so the UI displays a clear disabled/unavailable state
   * rather than routing visitors to unrelated pages.
   */
  githubUrl: string | null;
  liveUrl: string | null;
  statusNote: string;
  accent: 'gold' | 'orange' | 'ivory';
  visualVariant:
    | 'neuroguard'
    | 'prepmate'
    | 'hiring'
    | 'campuspulse'
    | 'fakenews'
    | 'gps'
    | 'loopmint';
}

export const projectsData: ProjectItem[] = [
  {
    id: 'neuroguard',
    index: '01',
    name: 'NeuroGuard',
    tagline: 'Real-Time Seizure Monitoring & Caregiver Alert System',
    category: 'IoT / TinyML / Mobile Health',
    filterGroup: 'IoT & Systems',
    featured: true,
    description:
      'A caregiver-focused mobile monitoring system streaming patient motion and physiological telemetry from an ESP32 wearable device with resilient connectivity tracking and emergency response guidance.',
    problemSolved:
      'Caregivers need reliable, low-latency patient status visibility even when IoT wearable telemetry drops intermittently or arrives as partial payloads.',
    implementationHighlights: [
      'Engineered live connectivity states (ONLINE, DEGRADED, OFFLINE, RECONNECTING) derived from device last-seen timestamps.',
      'Integrated Firebase Realtime Database, local & FCM push alerts, emergency calling, first-aid audio guidance, battery monitoring, and OpenStreetMap location support.',
      'Refactored the mobile codebase into a pure Riverpod feature-module architecture with resilient handling for partial telemetry payloads.',
    ],
    stack: [
      'Flutter',
      'Riverpod',
      'Firebase RTDB',
      'ESP32',
      'TinyML',
      'FCM',
      'OpenStreetMap',
    ],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Source repository kept private / configurable in src/data/projects.ts',
    accent: 'gold',
    visualVariant: 'neuroguard',
  },
  {
    id: 'prepmate-ai',
    index: '02',
    name: 'PrepMate AI',
    tagline: 'Personal AI Interview Coach & Adaptive Prep Platform',
    category: 'Full Stack / Generative AI',
    filterGroup: 'Full Stack',
    description:
      'An AI-driven technical interview preparation platform combining resume-aware question generation, mixed evaluation formats, and performance analytics for students.',
    problemSolved:
      'Generic interview question banks fail to adapt to a candidate’s specific resume, target difficulty, and weak areas across conceptual and descriptive rounds.',
    implementationHighlights: [
      'Implemented Firebase email/password + Google authentication alongside JWT-backed Express REST workflows and MongoDB persistence.',
      'Built an interview engine supporting difficulty selection and mixed formats—MCQs, aptitude, and descriptive prompts.',
      'Integrated Groq and Gemini APIs for contextual question generation, structured AI feedback, and session analytics.',
    ],
    stack: ['React', 'Vite', 'Node.js', 'Express.js', 'MongoDB', 'Firebase Auth', 'Groq / Gemini'],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Repository URL configurable in src/data/projects.ts',
    accent: 'orange',
    visualVariant: 'prepmate',
  },
  {
    id: 'ai-hiring-platform',
    index: '03',
    name: 'AI Hiring Platform',
    tagline: 'Role-Based Intelligent Resume Matching & Skill-Gap Analysis',
    category: 'Full Stack / AI & NLP',
    filterGroup: 'Full Stack',
    description:
      'A multi-role recruitment platform serving candidates, recruiters, and administrators with automated PDF/DOCX resume parsing, AI matching scores, and skill-gap diagnostics.',
    problemSolved:
      'Manual resume screening hides qualified candidates behind inconsistent keyword formatting and leaves applicants without actionable feedback on missing competencies.',
    implementationHighlights: [
      'Built distinct role-based flows and permissions for candidates, recruiters, and administrators.',
      'Implemented PDF and DOCX resume-ingestion workflows feeding AI scoring, candidate recommendations, and skill-gap breakdowns.',
      'Connected React/Vite frontend interfaces to deployment-oriented Express.js and MongoDB services.',
    ],
    stack: ['React', 'Vite', 'Express.js', 'MongoDB', 'AI / NLP', 'PDF/DOCX Parsing'],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Repository URL configurable in src/data/projects.ts',
    accent: 'ivory',
    visualVariant: 'hiring',
  },
  {
    id: 'campuspulse',
    index: '04',
    name: 'CampusPulse',
    tagline: 'AI Smart Campus Helpdesk — PulseX / GDG on Campus',
    category: 'AI / Hackathon / Smart Campus',
    filterGroup: 'AI & ML',
    description:
      'An intelligent campus assistance platform developed in the PulseX / GDG on Campus hackathon context to answer student queries instantaneously with Google Gemini and Firebase.',
    problemSolved:
      'Students routinely navigate fragmented campus notices, schedules, and administrative procedures instead of receiving immediate, unified guidance.',
    implementationHighlights: [
      'Designed an AI-powered query resolution interface tailored for rapid student onboarding and campus inquiries.',
      'Integrated Google Gemini API reasoning with a real-time Firebase backend for responsive query handling.',
    ],
    stack: ['Google Gemini API', 'Firebase', 'React', 'JavaScript'],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Hackathon build • URL configurable',
    accent: 'gold',
    visualVariant: 'campuspulse',
  },
  {
    id: 'fake-news-detection',
    index: '05',
    name: 'Multimodal & Hybrid Fake News Detection',
    tagline: 'Misinformation Analysis Through Combined Signal Architectures',
    category: 'Machine Learning / Academic Research',
    filterGroup: 'AI & ML',
    description:
      'An ongoing academic ML research exploration studying multimodal feature extraction and hybrid model architectures for identifying misinformation across combined information signals.',
    problemSolved:
      'Single-modality text classifiers struggle when deceptive content relies on cross-modal framing or structural cues across headlines, body context, and metadata.',
    implementationHighlights: [
      'Conducted a structured literature survey comparing textual, visual, and metadata fusion paradigms.',
      'Completed research gap analysis guiding hybrid feature-extraction architecture design without overclaiming unverified benchmarks.',
    ],
    stack: ['Python', 'Scikit-learn', 'PyTorch', 'NLP', 'Multimodal ML'],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Academic research track • experimental benchmarks omitted until verified',
    accent: 'orange',
    visualVariant: 'fakenews',
  },
  {
    id: 'gps-navigation',
    index: '06',
    name: 'GPS Navigation System',
    tagline: 'Weighted Graph Routing with Dijkstra’s Shortest-Path Engine',
    category: 'Algorithms / DAA Case Study',
    filterGroup: 'IoT & Systems',
    description:
      'A graph-based navigation and route calculation engine modeling road networks as weighted adjacency graphs to compute optimal shortest paths via Dijkstra’s algorithm.',
    problemSolved:
      'Demonstrates deterministic shortest-path computation over weighted node graphs with transparent step-by-step path traversal.',
    implementationHighlights: [
      'Modeled locations and weighted route segments using clean graph representations and priority-queue relaxation.',
      'Visualized optimal path selection, cumulative edge weights, and traversal state.',
    ],
    stack: ['Dijkstra Algorithm', 'Graph Theory', 'C++ / Java', 'DAA'],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'DAA Case Study • URL configurable',
    accent: 'ivory',
    visualVariant: 'gps',
  },
  {
    id: 'loopmint',
    index: '07',
    name: 'LoopMint',
    tagline: 'Circular-Technology Sustainability Platform Concept',
    category: 'Startup / Entrepreneurship',
    filterGroup: 'Product & Research',
    description:
      'A circular-technology sustainability platform concept reimagining how digital products track, extend, and close the loop on hardware and consumer lifecycle impact.',
    problemSolved:
      'Bridges fragmented lifecycle visibility between consumers and refurbishment/recycling touchpoints through an accessible digital product experience.',
    implementationHighlights: [
      'Developed startup concept positioning, visual brand identity, and user journey framing.',
      'Focused on sustainability-centered product design and clear value articulation.',
    ],
    stack: ['Product Strategy', 'Brand Identity', 'UI/UX', 'Sustainability'],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Product & entrepreneurship concept',
    accent: 'gold',
    visualVariant: 'loopmint',
  },
];
