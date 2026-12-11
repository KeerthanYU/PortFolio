import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BrainCircuit,
  Compass,
  ExternalLink,
  FileSearch,
  Lock,
  MessageSquareCode,
  Recycle,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import {
  projectsData,
  type ProjectCategoryFilter,
  type ProjectItem,
} from '@/data/projects';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';

const FILTERS: ProjectCategoryFilter[] = [
  'All',
  'IoT & Systems',
  'Full Stack',
  'AI & ML',
  'Product & Research',
];

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

const TiltCard: React.FC<TiltCardProps> = ({ children, className = '' }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ rotateX: 0, rotateY: 0 });
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTransform({
      rotateX: (0.5 - py) * 5.5,
      rotateY: (px - 0.5) * 5.5,
    });
    setSpotlight({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform({ rotateX: 0, rotateY: 0 });
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX: transform.rotateX,
        rotateY: transform.rotateY,
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, mass: 0.6 }}
      style={{ transformStyle: 'preserve-3d' }}
      className={`panel-surface-interactive relative overflow-hidden rounded-3xl ${className}`}
    >
      {/* Dynamic cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(480px circle at ${spotlight.x}% ${spotlight.y}%, rgba(6,182,212,0.11), rgba(139,92,246,0.06) 40%, transparent 72%)`,
        }}
      />
      {children}
    </motion.div>
  );
};

const ProjectLinksBar: React.FC<{ project: ProjectItem }> = ({ project }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
      <div className="flex flex-wrap items-center gap-2.5">
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-cyan-400/50 hover:bg-cyan-500/15"
          >
            <FaGithub size={13} />
            <span>Repository</span>
            <ArrowUpRight size={13} />
          </a>
        ) : (
          <span
            title={project.statusNote}
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.02] px-3.5 py-1.5 text-xs text-slate-500"
          >
            <Lock size={12} />
            <span>Repo Link Pending</span>
          </span>
        )}

        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3.5 py-1.5 text-xs font-medium text-cyan-200 ring-1 ring-cyan-400/35 transition hover:bg-cyan-500/25"
          >
            <span>Live Demo</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>

      <span className="font-mono text-[10px] text-slate-500">{project.statusNote}</span>
    </div>
  );
};

type NeuroState = 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'RECONNECTING';

const NEURO_STATE_COLORS: Record<NeuroState, string> = {
  ONLINE: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  DEGRADED: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  OFFLINE: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
  RECONNECTING: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300',
};

const NeuroGuardPreview: React.FC = () => {
  const [deviceState, setDeviceState] = useState<NeuroState>('ONLINE');

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#030303]/85 p-5">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
        <div className="flex items-center gap-2">
          <Activity size={15} className="text-cyan-400" />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300">
            ESP32 Telemetry State Simulator
          </span>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${NEURO_STATE_COLORS[deviceState]}`}
        >
          {deviceState}
        </span>
      </div>

      {/* Simulated physiological waveform visual */}
      <div className="my-4 rounded-xl border border-white/[0.06] bg-[#080B14] p-4">
        <svg viewBox="0 0 360 88" className="h-20 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="ecgGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.8" />
            </linearGradient>
          </defs>
          <path
            d={
              deviceState === 'OFFLINE'
                ? 'M0 44 L360 44'
                : deviceState === 'DEGRADED'
                  ? 'M0 44 L70 44 L88 30 L102 58 L118 44 L195 44 L212 36 L225 52 L240 44 L360 44'
                  : 'M0 44 L54 44 L68 18 L82 72 L96 44 L152 44 L168 14 L182 76 L196 44 L264 44 L278 22 L292 66 L306 44 L360 44'
            }
            fill="none"
            stroke="url(#ecgGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>Architecture: Pure Riverpod Feature Modules</span>
          <span>Alerting: Local + FCM</span>
        </div>
      </div>

      {/* Interactive state switcher */}
      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
          Inspect Caregiver Connection States:
        </p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {(['ONLINE', 'DEGRADED', 'OFFLINE', 'RECONNECTING'] as NeuroState[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setDeviceState(st)}
              className={`rounded-lg border px-2 py-1.5 font-mono text-[10px] transition ${
                deviceState === st
                  ? NEURO_STATE_COLORS[st]
                  : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const CompactProjectVisual: React.FC<{ project: ProjectItem }> = ({ project }) => {
  switch (project.visualVariant) {
    case 'prepmate':
      return (
        <div className="rounded-xl border border-white/[0.08] bg-[#030303]/80 p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span className="text-violet-300">PREP SESSION ENGINE</span>
            <span>Auth: Firebase + JWT</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-[10px]">
            <div className="rounded-lg border border-white/[0.07] bg-[#080B14] py-2 text-slate-300">
              MCQs
            </div>
            <div className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 py-2 text-cyan-200">
              Aptitude
            </div>
            <div className="rounded-lg border border-violet-400/30 bg-violet-500/10 py-2 text-violet-200">
              Descriptive
            </div>
          </div>
        </div>
      );
    case 'hiring':
      return (
        <div className="rounded-xl border border-white/[0.08] bg-[#030303]/80 p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span className="flex items-center gap-1.5 text-blue-300">
              <FileSearch size={12} /> PDF/DOCX MATCH PIPELINE
            </span>
            <span>3 Roles</span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[10px]">
            <span className="rounded-md border border-white/10 bg-[#080B14] px-2.5 py-1.5 text-slate-300">
              Candidate
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-cyan-400/60 to-violet-400/60" />
            <span className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1.5 text-cyan-200">
              AI Scoring
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-violet-400/60 to-blue-400/60" />
            <span className="rounded-md border border-white/10 bg-[#080B14] px-2.5 py-1.5 text-slate-300">
              Skill Gap
            </span>
          </div>
        </div>
      );
    case 'campuspulse':
      return (
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#030303]/75 px-3.5 py-3">
          <MessageSquareCode size={18} className="shrink-0 text-cyan-400" />
          <p className="font-mono text-[11px] text-slate-300">
            Student Query → Gemini Context → Firebase Sync
          </p>
        </div>
      );
    case 'fakenews':
      return (
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#030303]/75 px-3.5 py-3">
          <BrainCircuit size={18} className="shrink-0 text-violet-400" />
          <p className="font-mono text-[11px] text-slate-300">
            Multimodal Signals → Hybrid Fusion Architecture
          </p>
        </div>
      );
    case 'gps':
      return (
        <div className="rounded-xl border border-white/[0.08] bg-[#030303]/75 p-3">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-blue-300">
            <span className="flex items-center gap-1.5">
              <Compass size={12} /> Dijkstra Shortest-Path Graph
            </span>
            <span>Weighted Edges</span>
          </div>
          <svg viewBox="0 0 260 56" className="h-12 w-full" aria-hidden="true">
            <line x1="24" y1="36" x2="96" y2="14" stroke="#334155" strokeWidth="1.5" />
            <line x1="24" y1="36" x2="108" y2="44" stroke="#06B6D4" strokeWidth="2.2" />
            <line x1="108" y1="44" x2="178" y2="20" stroke="#06B6D4" strokeWidth="2.2" />
            <line x1="96" y1="14" x2="178" y2="20" stroke="#334155" strokeWidth="1.5" />
            <line x1="178" y1="20" x2="238" y2="34" stroke="#8B5CF6" strokeWidth="2.2" />
            <circle cx="24" cy="36" r="5" fill="#06B6D4" />
            <circle cx="96" cy="14" r="4" fill="#475569" />
            <circle cx="108" cy="44" r="5" fill="#06B6D4" />
            <circle cx="178" cy="20" r="5" fill="#8B5CF6" />
            <circle cx="238" cy="34" r="5" fill="#F8FAFC" />
          </svg>
        </div>
      );
    default:
      return (
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#030303]/75 px-3.5 py-3">
          <Recycle size={18} className="shrink-0 text-cyan-300" />
          <p className="font-mono text-[11px] text-slate-300">
            Circular Product Lifecycle • Brand &amp; Strategy
          </p>
        </div>
      );
  }
};

export const Projects: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectCategoryFilter>('All');

  const filtered =
    activeFilter === 'All'
      ? projectsData
      : projectsData.filter((p) => p.filterGroup === activeFilter);

  const flagship = filtered.find((p) => p.id === 'neuroguard');
  const majorPair = filtered.filter(
    (p) => p.id === 'prepmate-ai' || p.id === 'ai-hiring-platform'
  );
  const secondaryProjects = filtered.filter(
    (p) =>
      p.id !== 'neuroguard' &&
      p.id !== 'prepmate-ai' &&
      p.id !== 'ai-hiring-platform'
  );

  return (
    <SectionWrapper id="projects">
      <SectionHeading
        index="04"
        eyebrow="Selected Builds & Case Studies"
        title="Software engineered from real problems to working systems."
        accentWord="working systems"
        description="A varied engineering showcase spanning real-time IoT healthcare telemetry, AI interview and hiring platforms, hackathon assistants, and algorithmic systems."
      />

      {/* Category Filter Tabs */}
      <div className="mb-10 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
                isActive
                  ? 'border border-cyan-400/45 bg-cyan-500/15 text-white shadow-[0_0_20px_-6px_rgba(6,182,212,0.5)]'
                  : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      <div className="space-y-8">
        {/* Tier 1: Flagship Featured Product Split Card (NeuroGuard) */}
        {flagship && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
          >
            <TiltCard className="p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
                <div className="flex flex-col justify-between gap-6 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-200">
                        Featured Flagship • {flagship.index}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                        {flagship.category}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-semibold text-[#F8FAFC] sm:text-3xl">
                      {flagship.name}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-cyan-300/90">
                      {flagship.tagline}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]/90">
                      {flagship.description}
                    </p>

                    <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#030303]/60 p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        Problem Being Solved
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {flagship.problemSolved}
                      </p>
                    </div>

                    <ul className="mt-4 space-y-2">
                      {flagship.implementationHighlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#94A3B8] sm:text-[13px]"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {flagship.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <ProjectLinksBar project={flagship} />
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <NeuroGuardPreview />
                </div>
              </div>
            </TiltCard>
          </motion.div>
        )}

        {/* Tier 2: Asymmetric Full-Stack AI Platforms */}
        {majorPair.length > 0 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {majorPair.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="flex"
              >
                <TiltCard className="flex w-full flex-col justify-between p-6 sm:p-8">
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-violet-300">
                          {project.index} / {project.category}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8FAFC]">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-300">
                        {project.tagline}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                        {project.description}
                      </p>
                    </div>

                    <CompactProjectVisual project={project} />

                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        Key Implementation Details
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {project.implementationHighlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                          >
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-violet-400" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <ProjectLinksBar project={project} />
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}

        {/* Tier 3: Research, Hackathon, Algorithm & Product Bento Row */}
        {secondaryProjects.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-6 ${
              secondaryProjects.length === 1 ? 'max-w-2xl' : 'md:grid-cols-2'
            }`}
          >
            {secondaryProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="flex"
              >
                <TiltCard className="flex w-full flex-col justify-between p-6">
                  <div className="space-y-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-400">
                        {project.index} / {project.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F8FAFC]">
                        {project.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">{project.tagline}</p>
                      <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
                        {project.description}
                      </p>
                    </div>

                    <CompactProjectVisual project={project} />

                    <ul className="space-y-1.5">
                      {project.implementationHighlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#94A3B8]"
                        >
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400/75" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <ProjectLinksBar project={project} />
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
};
