export type ProjectCategoryFilter =
  | 'All'
  | 'AI & ML'
  | 'Full Stack'
  | 'IoT & Systems'
  | 'Product & Research';

export interface ProjectCaseStudyArchitectureLayer {
  layer: string;
  summary: string;
  components: string[];
}

export interface ProjectCaseStudyDbTable {
  tableNumber: string;
  name: string;
  role: string;
  relationships: string;
  safeguards: string;
}

export interface ProjectCaseStudyFeatureGroup {
  number: string;
  title: string;
  roleTag: string;
  items: string[];
}

export interface ProjectCaseStudyStackGroup {
  category: string;
  items: string[];
}

export interface ProjectCaseStudyChallenge {
  title: string;
  challenge: string;
  implementation: string;
}

export interface ProjectCaseStudyScreenPlaceholder {
  id: 'admin' | 'prosumer' | 'consumer';
  roleLabel: string;
  title: string;
  caption: string;
  modules: string[];
  imageUrl: string | null;
}

export interface ProjectCaseStudy {
  fullTitle: string;
  domainSubtitle: string;
  overview: string;
  problemStatement: string;
  proposedSolution: string;
  architectureSummary: string;
  architectureLayers: ProjectCaseStudyArchitectureLayer[];
  databaseSummary: string;
  databaseTables: ProjectCaseStudyDbTable[];
  databaseSafeguards: string[];
  featureGroups: ProjectCaseStudyFeatureGroup[];
  techStackGroups: ProjectCaseStudyStackGroup[];
  challenges: ProjectCaseStudyChallenge[];
  screenshots: ProjectCaseStudyScreenPlaceholder[];
}

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  tagline: string;
  category: string;
  domainBadge?: string;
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
    | 'solargrid'
    | 'prepmate'
    | 'hiring'
    | 'campuspulse'
    | 'fakenews'
    | 'gps'
    | 'loopmint';
  caseStudy?: ProjectCaseStudy;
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
    id: 'solargrid',
    index: '02',
    name: 'SOLARGRID',
    tagline: 'P2P Neighborhood Solar Microgrid Management System',
    category: 'Full-Stack Development',
    domainBadge: 'Full-Stack Web Application · DBMS · Renewable Energy',
    filterGroup: 'Full Stack',
    featured: true,
    description:
      'A full-stack Peer-to-Peer (P2P) Neighborhood Solar Microgrid Management System connecting households, smart meters, energy generation, consumption, P2P contracts, and monthly settlements through role-based dashboards and a relational MySQL backend.',
    problemSolved:
      'Local solar neighborhoods lack unified infrastructure for prosumers to manage surplus energy, consumers to access local energy trading opportunities, and administrators to audit meters, contracts, and settlements under strict data integrity.',
    implementationHighlights: [
      'Architected a 6-table MySQL relational schema linking households, smart meters, energy generation, consumption, P2P contracts, and monthly settlements with primary/foreign keys, SQL CHECK constraints, and database triggers.',
      'Built separate role-based portals and protected REST workflows for Admin, Prosumer, and Consumer accounts using Node.js, Express.js, React, Vite, Tailwind CSS, and Axios.',
      'Implemented HTTP-only JWT cookie authentication, bcrypt password hashing, CSRF protection, and role-based route authorization across frontend and backend.',
    ],
    stack: [
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Axios',
      'Node.js',
      'Express.js',
      'MySQL',
      'SQL Triggers & Constraints',
      'JWT & HTTP-Only Cookies',
      'CSRF Protection',
      'bcrypt',
    ],
    githubUrl: null,
    liveUrl: null,
    statusNote: 'Completed Full-Stack & DBMS System · Repository URL configurable',
    accent: 'gold',
    visualVariant: 'solargrid',
    caseStudy: {
      fullTitle: 'SOLARGRID — P2P Neighborhood Solar Microgrid Management System',
      domainSubtitle: 'Full-Stack Web Application | DBMS | Renewable Energy',
      overview:
        'SOLARGRID is a full-stack Peer-to-Peer (P2P) Neighborhood Solar Microgrid Management System designed to enable local households to participate in structured neighborhood renewable energy sharing. Prosumers can manage surplus solar generation, consumers can explore energy trading opportunities and track contracts, and administrators oversee households, smart meters, user accounts, microgrid telemetry, contracts, and monthly settlements through a centralized system.',
      problemStatement:
        'Decentralized neighborhood solar setups often suffer from fragmented metering records, manual tracking of household surplus versus consumption, and lack of transactional guarantees when matching local prosumers with consumers. Without database-level integrity and strict role isolation, concurrent contract creation, unauthorized access, or inconsistent settlement balances can compromise trust in local energy exchange.',
      proposedSolution:
        'SOLARGRID unifies neighborhood energy operations around a centralized React + Node.js/Express + MySQL platform with clear separation between Admin, Prosumer, and Consumer roles. Relational foreign-key modeling, SQL CHECK constraints, and database triggers enforce consistency across generation, consumption, P2P contracts, and monthly settlements, while HTTP-only JWT cookies, CSRF protection, and bcrypt hashing secure every session and API transaction.',
      architectureSummary:
        'The system uses a cleanly separated three-tier architecture: a role-aware React/Vite/Tailwind single-page client communicating via configured Axios requests to a Node.js and Express.js REST API, backed by a constraint-enforced MySQL relational database.',
      architectureLayers: [
        {
          layer: 'Client Presentation Tier',
          summary:
            'Role-isolated Admin, Prosumer, and Consumer interfaces built with reusable UI components and protected routing.',
          components: [
            'React.js + Vite SPA',
            'Tailwind CSS design system',
            'Axios API client with credentials & CSRF headers',
            'Protected role-based navigation',
          ],
        },
        {
          layer: 'Application & Security Tier',
          summary:
            'Express.js REST APIs validating authenticated sessions, enforcing role-based authorization, and orchestrating domain workflows.',
          components: [
            'Node.js & Express.js REST controllers',
            'JWT signed sessions in HTTP-only cookies',
            'CSRF validation middleware',
            'bcrypt password hashing & RBAC guards',
          ],
        },
        {
          layer: 'Relational Persistence Tier',
          summary:
            'Normalized MySQL schema coordinating metering, trading contracts, and monthly financial/energy settlement audits.',
          components: [
            'MySQL 6-table relational schema',
            'Primary key & foreign key referential links',
            'SQL CHECK validation rules',
            'Database triggers for automated ledger & consistency checks',
          ],
        },
      ],
      databaseSummary:
        'SOLARGRID’s DBMS layer centers on six interconnected relational tables capturing the full neighborhood microgrid lifecycle, protected by referential integrity and database-level validation.',
      databaseTables: [
        {
          tableNumber: '01',
          name: 'User Accounts & Roles',
          role: 'Stores registered Admin, Prosumer, and Consumer credentials with bcrypt password hashes and authorization roles.',
          relationships: 'Links authorized users to managed household profiles and platform audit flows.',
          safeguards: 'Role enumeration validation and uniqueness constraints on account identifiers.',
        },
        {
          tableNumber: '02',
          name: 'Households',
          role: 'Represents participating neighborhood residences categorized by participation role and ownership metadata.',
          relationships: 'Parent entity referenced by smart meters, energy logs, contracts, and settlements.',
          safeguards: 'Primary key uniqueness and foreign key ownership mapping.',
        },
        {
          tableNumber: '03',
          name: 'Smart Meters',
          role: 'Tracks registered metering hardware attached to neighborhood households.',
          relationships: 'Foreign key relationship to Households (each meter bound to a valid household).',
          safeguards: 'Status integrity checks and referential constraints preventing orphaned meters.',
        },
        {
          tableNumber: '04',
          name: 'Energy Generation & Consumption Logs',
          role: 'Records periodic solar energy generation and household electricity consumption readings used to determine surplus.',
          relationships: 'Associated with Households and Smart Meters for verifiable surplus accounting.',
          safeguards: 'SQL CHECK constraints ensuring non-negative energy quantities and trigger-backed surplus verification.',
        },
        {
          tableNumber: '05',
          name: 'P2P Energy Contracts',
          role: 'Manages peer-to-peer energy trading agreements linking prosumer offers with consumer demand.',
          relationships: 'References participating Households (prosumer & consumer sides) and feeds monthly settlement calculation.',
          safeguards: 'SQL CHECK constraints and triggers validating contract quantities and lifecycle states.',
        },
        {
          tableNumber: '06',
          name: 'Monthly Settlements',
          role: 'Consolidates periodic energy exchanges and contract obligations into structured monthly settlement records.',
          relationships: 'Derived from executed P2P Contracts and verified generation/consumption records.',
          safeguards: 'Relational foreign keys and trigger-maintained settlement consistency.',
        },
      ],
      databaseSafeguards: [
        'Six core relational tables maintaining strict normalization and traceability across households, meters, logs, contracts, and settlements.',
        'Primary and foreign key constraints preserving referential integrity when managing households, smart meters, and user accounts.',
        'SQL CHECK constraints rejecting invalid domains or non-compliant numeric quantities at the database engine layer.',
        'Database triggers automating validation and maintaining synchronized state transitions during contract and settlement operations.',
      ],
      featureGroups: [
        {
          number: '01',
          title: 'Admin Dashboard',
          roleTag: 'System Operator',
          items: [
            'Household management across participating neighborhood properties',
            'Smart meter registration, status tracking, and household binding',
            'User account management across Admin, Prosumer, and Consumer profiles',
            'Microgrid-wide energy monitoring across generation and consumption flows',
            'Contract and monthly settlement oversight & reconciliation',
            'Analytics and statistics summarizing neighborhood microgrid activity',
          ],
        },
        {
          number: '02',
          title: 'Prosumer Dashboard',
          roleTag: 'Solar Producer',
          items: [
            'Monitor household solar energy generation trends',
            'Track domestic energy consumption side-by-side with production',
            'View calculated surplus energy available for neighborhood sharing',
            'Access the P2P energy marketplace to list and coordinate surplus energy',
            'Manage and monitor active Peer-to-Peer energy contracts',
            'View monthly settlement statements',
          ],
        },
        {
          number: '03',
          title: 'Consumer Dashboard',
          roleTag: 'Energy Buyer',
          items: [
            'Monitor household energy consumption records',
            'Explore available neighborhood P2P energy trading opportunities',
            'View executed and active Peer-to-Peer contracts',
            'Track monthly settlement history and statuses',
          ],
        },
        {
          number: '04',
          title: 'Database Management (MySQL)',
          roleTag: 'DBMS Core',
          items: [
            'Six core relational database tables modeling the complete microgrid domain',
            'Structured household and smart meter relational mapping',
            'Granular energy generation and household consumption tracking',
            'End-to-end P2P contract lifecycle persistence',
            'Monthly settlement records tied cleanly to contractual exchanges',
            'Database-level validation enforced with SQL CHECK constraints and triggers',
          ],
        },
        {
          number: '05',
          title: 'Authentication & Security',
          roleTag: 'Access Control',
          items: [
            'Separate Admin, Prosumer, and Consumer role flows and permissions',
            'Secure login and logout workflows backed by JWT authentication',
            'HTTP-only authentication cookies preventing client-side script token access',
            'CSRF protection safeguarding state-changing REST operations',
            'bcrypt password hashing before database storage',
            'Protected routes and server-side role-based authorization checks',
          ],
        },
      ],
      techStackGroups: [
        {
          category: 'Frontend',
          items: ['React.js', 'Vite', 'Tailwind CSS', 'Axios', 'Reusable UI Components'],
        },
        {
          category: 'Backend',
          items: ['Node.js', 'Express.js', 'REST APIs'],
        },
        {
          category: 'Database',
          items: [
            'MySQL',
            'Relational Database Design',
            'Primary & Foreign Key Constraints',
            'SQL CHECK Constraints',
            'Database Triggers',
          ],
        },
        {
          category: 'Security',
          items: [
            'JWT Authentication',
            'HTTP-Only Cookies',
            'CSRF Protection',
            'bcrypt Password Hashing',
            'Role-Based Access Control (RBAC)',
          ],
        },
      ],
      challenges: [
        {
          title: 'Enforcing Data Integrity Across Contracts & Surplus Energy',
          challenge:
            'Keeping household solar generation, consumption, available surplus, P2P contracts, and monthly settlements consistent requires guaranteeing business rules even beneath application-level API logic.',
          implementation:
            'Designed a normalized 6-table MySQL schema reinforced with explicit foreign-key relationships, SQL CHECK constraints, and database triggers so invalid quantities and inconsistent state transitions are rejected directly by the database engine.',
        },
        {
          title: 'Hardening Multi-Role Cookie Sessions Against XSS & CSRF',
          challenge:
            'Storing authentication state solely in browser localStorage exposes tokens to script injection, while moving tokens into cookies introduces cross-site request forgery risks.',
          implementation:
            'Issued signed JWT credentials inside HTTP-only cookies alongside CSRF protection verification and bcrypt password hashing, enforcing protected routes and strict server-side authorization across Admin, Prosumer, and Consumer endpoints.',
        },
        {
          title: 'Serving Distinct Operational Workflows Within One Microgrid Model',
          challenge:
            'Administrators, prosumers, and consumers interact with overlapping energy and contract entities from completely different perspectives and permissions.',
          implementation:
            'Structured reusable React/Tailwind UI primitives backed by role-scoped Express REST endpoints so each persona operates an uncluttered workspace grounded in the same source-of-truth MySQL data.',
        },
      ],
      screenshots: [
        {
          id: 'admin',
          roleLabel: 'Role 01 · Admin Portal',
          title: 'Microgrid Administration & Settlement Oversight',
          caption:
            'Placeholder layout preview for Admin dashboard covering household registry, smart meters, user accounts, microgrid monitoring, contracts, settlements, and analytics. Replace imageUrl when actual application captures are added.',
          modules: [
            'Households & Smart Meters Registry',
            'User Accounts & Role Assignment',
            'Grid-Wide Generation vs Consumption View',
            'Contracts & Monthly Settlements Console',
          ],
          imageUrl: null,
        },
        {
          id: 'prosumer',
          roleLabel: 'Role 02 · Prosumer Portal',
          title: 'Solar Surplus Tracking & P2P Energy Marketplace',
          caption:
            'Placeholder layout preview for Prosumer dashboard highlighting generation monitoring, household consumption, available surplus tracking, P2P trading marketplace, active contracts, and settlements.',
          modules: [
            'Solar Generation & Consumption Ledger',
            'Net Surplus Calculation Display',
            'P2P Marketplace Offer Management',
            'Active Contracts & Settlement Statements',
          ],
          imageUrl: null,
        },
        {
          id: 'consumer',
          roleLabel: 'Role 03 · Consumer Portal',
          title: 'Household Usage & Local Trading Discovery',
          caption:
            'Placeholder layout preview for Consumer dashboard showing household consumption monitoring, open P2P energy trading opportunities, contract tracking, and monthly settlements.',
          modules: [
            'Household Energy Consumption Monitor',
            'Available Neighbor Energy Offers',
            'P2P Contract Participation View',
            'Monthly Settlement Tracker',
          ],
          imageUrl: null,
        },
      ],
    },
  },
  {
    id: 'prepmate-ai',
    index: '03',
    name: 'PrepMate AI',
    tagline: 'Personal AI Interview Coach & Adaptive Prep Platform',
    category: 'Full Stack / Generative AI',
    filterGroup: 'Full Stack',
    featured: true,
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
    index: '04',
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
    index: '05',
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
    index: '06',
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
    index: '07',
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
    index: '08',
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
