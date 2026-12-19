import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  projectsData,
  type ProjectCategoryFilter,
  type ProjectItem,
} from '@/data/projects';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SolarGridPreview } from '@/components/projects/SolarGridPreview';
import { ProjectCaseStudyModal } from '@/components/projects/ProjectCaseStudyModal';

const FILTERS: ProjectCategoryFilter[] = [
  'All',
  'IoT & Systems',
  'Full Stack',
  'AI & ML',
  'Product & Research',
];

type NeuroState = 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'RECONNECTING';

const NEURO_STATE_TEXT: Record<NeuroState, string> = {
  ONLINE: 'text-[#C5A46D] border-[#C5A46D]',
  DEGRADED: 'text-[#C66B38] border-[#C66B38]',
  OFFLINE: 'text-[#77736C] border-[rgba(245,241,232,0.18)]',
  RECONNECTING: 'text-[#F5F1E8] border-[#F5F1E8]',
};

const ProjectLinks: React.FC<{
  project: ProjectItem;
  onViewCaseStudy?: () => void;
}> = ({ project, onViewCaseStudy }) => (
  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(245,241,232,0.1)] pt-4">
    <div className="flex flex-wrap items-center gap-4 text-[13px] sm:gap-5">
      {project.caseStudy && onViewCaseStudy && (
        <button
          type="button"
          data-testid={`view-case-study-${project.id}`}
          onClick={onViewCaseStudy}
          className="group/cs inline-flex items-center gap-2 rounded-[4px] border border-[#C5A46D] bg-[#C5A46D]/12 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#F5F1E8] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C66B38] hover:bg-[#C66B38] hover:text-[#F5F1E8]"
        >
          <span>View Case Study</span>
          <ArrowRight
            size={13}
            className="text-[#C5A46D] transition-transform duration-200 group-hover/cs:translate-x-0.5 group-hover/cs:text-[#F5F1E8]"
          />
        </button>
      )}

      {project.githubUrl ? (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link editorial-link-underline font-medium text-[#F5F1E8] transition-colors hover:text-[#C5A46D]"
        >
          <span>View Repository</span>
          <ArrowUpRight
            size={14}
            className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
          />
        </a>
      ) : (
        <span className="font-mono text-[11px] text-[#77736C]">
          Repository Private / Configurable
        </span>
      )}

      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link editorial-link-underline font-medium text-[#C5A46D] transition-colors hover:text-[#F5F1E8]"
        >
          <span>Live Demo</span>
          <ArrowUpRight
            size={14}
            className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
          />
        </a>
      )}
    </div>

    <span className="font-mono text-[11px] text-[#77736C]">{project.statusNote}</span>
  </div>
);

const ProjectEditorialPlate: React.FC<{
  project: ProjectItem;
  onOpenCaseStudy?: () => void;
}> = ({ project, onOpenCaseStudy }) => {
  const [neuroState, setNeuroState] = useState<NeuroState>('ONLINE');

  if (project.visualVariant === 'solargrid') {
    return <SolarGridPreview onOpenCaseStudy={onOpenCaseStudy} />;
  }

  if (project.visualVariant === 'neuroguard') {
    return (
      <div className="flex h-full flex-col justify-between border border-[rgba(245,241,232,0.12)] bg-[#111111] p-6 transition-colors duration-300 group-hover:border-[#C5A46D]/45">
        <div className="flex items-center justify-between border-b border-[rgba(245,241,232,0.1)] pb-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#77736C]">
            ESP32 Telemetry State Diagram
          </span>
          <span
            className={`border-b pb-0.5 font-mono text-[10px] ${NEURO_STATE_TEXT[neuroState]}`}
          >
            {neuroState}
          </span>
        </div>

        <div className="my-6 overflow-hidden border border-[rgba(245,241,232,0.08)] bg-[#080808] p-4 transition-colors duration-300 group-hover:border-[#C5A46D]/35">
          <svg viewBox="0 0 360 88" className="h-20 w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]" aria-hidden="true">
            <path
              d={
                neuroState === 'OFFLINE'
                  ? 'M0 44 L360 44'
                  : neuroState === 'DEGRADED'
                    ? 'M0 44 L70 44 L88 30 L102 58 L118 44 L195 44 L212 36 L225 52 L240 44 L360 44'
                    : 'M0 44 L54 44 L68 18 L82 72 L96 44 L152 44 L168 14 L182 76 L196 44 L264 44 L278 22 L292 66 L306 44 L360 44'
              }
              fill="none"
              stroke={neuroState === 'DEGRADED' ? '#C66B38' : '#C5A46D'}
              strokeWidth="1.8"
              strokeLinecap="square"
            />
          </svg>
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#77736C]">
            <span>Pure Riverpod Feature Modules</span>
            <span>Local + FCM Alerting</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['ONLINE', 'DEGRADED', 'OFFLINE', 'RECONNECTING'] as NeuroState[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setNeuroState(st)}
              className={`border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                neuroState === st
                  ? 'border-[#C5A46D] bg-[#171717] text-[#F5F1E8]'
                  : 'border-[rgba(245,241,232,0.12)] text-[#77736C] hover:text-[#F5F1E8]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (project.visualVariant === 'prepmate') {
    return (
      <div className="flex h-full flex-col justify-between border border-[rgba(245,241,232,0.12)] bg-[#111111] p-6 transition-colors duration-300 group-hover:border-[#C5A46D]/45">
        <div className="flex items-center justify-between border-b border-[rgba(245,241,232,0.1)] pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#77736C]">
          <span>Interview Assessment Flow</span>
          <span className="text-[#C5A46D]">Firebase + JWT</span>
        </div>

        <div className="my-6 grid grid-cols-3 divide-x divide-[rgba(245,241,232,0.1)] border border-[rgba(245,241,232,0.1)] bg-[#080808] text-center">
          <div className="p-4">
            <p className="font-mono text-[10px] text-[#77736C]">01</p>
            <p className="mt-1 font-display text-xs text-[#F5F1E8]">MCQs</p>
          </div>
          <div className="p-4">
            <p className="font-mono text-[10px] text-[#C5A46D]">02</p>
            <p className="mt-1 font-display text-xs text-[#F5F1E8]">Aptitude</p>
          </div>
          <div className="p-4">
            <p className="font-mono text-[10px] text-[#C66B38]">03</p>
            <p className="mt-1 font-display text-xs text-[#F5F1E8]">Descriptive</p>
          </div>
        </div>

        <p className="font-mono text-[11px] text-[#B8B3AA]">
          Resume-driven prompts · Difficulty scaling · AI feedback
        </p>
      </div>
    );
  }

  if (project.visualVariant === 'gps') {
    return (
      <div className="mt-6 border border-[rgba(245,241,232,0.1)] bg-[#111111] p-4">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-[#77736C]">
          <span className="text-[#C5A46D]">Dijkstra Shortest-Path Graph</span>
          <span>Weighted Edges</span>
        </div>
        <svg viewBox="0 0 260 56" className="h-12 w-full" aria-hidden="true">
          <line x1="24" y1="36" x2="96" y2="14" stroke="#3A3834" strokeWidth="1.2" />
          <line x1="24" y1="36" x2="108" y2="44" stroke="#C5A46D" strokeWidth="1.8" />
          <line x1="108" y1="44" x2="178" y2="20" stroke="#C5A46D" strokeWidth="1.8" />
          <line x1="96" y1="14" x2="178" y2="20" stroke="#3A3834" strokeWidth="1.2" />
          <line x1="178" y1="20" x2="238" y2="34" stroke="#C66B38" strokeWidth="1.8" />
          <circle cx="24" cy="36" r="4.5" fill="#C5A46D" />
          <circle cx="96" cy="14" r="3.5" fill="#77736C" />
          <circle cx="108" cy="44" r="4.5" fill="#C5A46D" />
          <circle cx="178" cy="20" r="4.5" fill="#C66B38" />
          <circle cx="238" cy="34" r="4.5" fill="#F5F1E8" />
        </svg>
      </div>
    );
  }

  return null;
};

export const Projects: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectCategoryFilter>('All');
  const [activeCaseStudyProject, setActiveCaseStudyProject] = useState<ProjectItem | null>(null);

  const filtered =
    activeFilter === 'All'
      ? projectsData
      : projectsData.filter((p) => p.filterGroup === activeFilter);

  const showcaseProjects = filtered.filter((p) => Boolean(p.featured));
  const editorialGridProjects = filtered.filter((p) => !p.featured);

  return (
    <SectionWrapper id="projects" atmosphere="black">
      <SectionHeading
        index="04"
        eyebrow="Selected Work"
        title="Software engineered with structure and purpose."
        accentWord="structure and purpose"
        description="Full-width engineering breakdowns and curated two-column case studies covering real-time IoT telemetry, AI platforms, research, and algorithms."
      />

      {/* Filter Navigation */}
      <div className="mb-12 flex flex-wrap gap-x-6 gap-y-2 border-b border-[rgba(245,241,232,0.12)] pb-4">
        {FILTERS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`border-b pb-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#C5A46D] text-[#C5A46D]'
                  : 'border-transparent text-[#77736C] hover:text-[#F5F1E8]'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Full-Width Alternating Editorial Showcases */}
      {showcaseProjects.length > 0 && (
        <div className="divide-y divide-[rgba(245,241,232,0.12)] border-b border-[rgba(245,241,232,0.12)]">
          {showcaseProjects.map((project, idx) => {
            const reverseDesktop = idx % 2 === 1;
            return (
              <motion.article
                key={project.id}
                data-testid={`project-card-${project.id}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6 }}
                className={`group grid grid-cols-1 gap-8 border-l-2 border-transparent px-4 py-12 transition-colors duration-300 hover:border-l-[#C5A46D] sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 ${
                  idx % 2 === 1 ? 'bg-[#101010]' : 'bg-[#080808]'
                }`}
              >
                <div
                  className={`lg:col-span-7 ${reverseDesktop ? 'lg:order-2' : ''}`}
                >
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                    <span className="font-serif text-2xl italic text-[#C5A46D] transition-colors duration-300 group-hover:text-[#C66B38]">
                      {project.index}
                    </span>
                    <span className="text-[#77736C]">/</span>
                    <span className="uppercase tracking-[0.14em] text-[#A7A29A]">
                      {project.category}
                    </span>
                    {project.domainBadge && (
                      <>
                        <span className="text-[#77736C]">·</span>
                        <span className="text-[11px] text-[#77736C]">
                          {project.domainBadge}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-[1.75rem] font-medium leading-[1.12] tracking-[-0.02em] text-[#F5F1E8] sm:text-[2.25rem] lg:text-[2.5rem]">
                    {project.name}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#C5A46D]">
                    {project.tagline}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#B8B3AA] sm:text-[15px]">
                    {project.description}
                  </p>

                  <ul className="mt-5 space-y-2">
                    {project.implementationHighlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-xs leading-relaxed text-[#77736C] sm:text-[13px]"
                      >
                        <span className="mt-2 h-px w-3 shrink-0 bg-[#C5A46D]/60" />
                        <span className="text-[#B8B3AA]">{point}</span>
                      </li>
                    ))}
                  </ul>

                  {project.caseStudy ? (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-[3px] border border-[rgba(245,241,232,0.12)] bg-[#141414] px-2.5 py-1 font-mono text-[10px] text-[#B8B3AA] transition-colors duration-200 group-hover:border-[rgba(197,164,109,0.28)] group-hover:text-[#F5F1E8]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-5 font-mono text-[11px] text-[#77736C]">
                      {project.stack.join(' · ')}
                    </p>
                  )}

                  <ProjectLinks
                    project={project}
                    onViewCaseStudy={() => setActiveCaseStudyProject(project)}
                  />
                </div>

                <div
                  className={`lg:col-span-5 ${reverseDesktop ? 'lg:order-1' : ''}`}
                >
                  <ProjectEditorialPlate
                    project={project}
                    onOpenCaseStudy={() => setActiveCaseStudyProject(project)}
                  />
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Balanced Two-Column Editorial Case Study Grid */}
      {editorialGridProjects.length > 0 && (
        <div
          className={`grid grid-cols-1 divide-y divide-[rgba(245,241,232,0.12)] ${
            editorialGridProjects.length > 1
              ? 'lg:grid-cols-2 lg:divide-x lg:divide-y-0'
              : ''
          }`}
        >
          {editorialGridProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: idx * 0.05 }}
              className={`group flex flex-col justify-between py-10 transition-colors duration-300 hover:bg-[#101010]/70 lg:py-12 ${
                editorialGridProjects.length > 1 && idx % 2 === 0
                  ? 'lg:pr-10'
                  : editorialGridProjects.length > 1
                    ? 'lg:pl-10'
                    : ''
              } ${
                idx >= 2
                  ? 'lg:border-t lg:border-[rgba(245,241,232,0.12)]'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-serif text-xl italic text-[#C5A46D] transition-colors duration-300 group-hover:text-[#C66B38]">
                      {project.index}
                    </span>
                    <span className="text-[#77736C]">/</span>
                    <span className="uppercase tracking-[0.12em] text-[#A7A29A]">
                      {project.category}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-[1.65rem] font-medium leading-[1.15] tracking-[-0.02em] text-[#F5F1E8] sm:text-[1.95rem]">
                  {project.name}
                </h3>
                <p className="mt-1 text-xs text-[#C5A46D]">{project.tagline}</p>

                <p className="mt-4 text-sm leading-relaxed text-[#B8B3AA]">
                  {project.description}
                </p>

                <ProjectEditorialPlate
                  project={project}
                  onOpenCaseStudy={() => setActiveCaseStudyProject(project)}
                />

                <ul className="mt-4 space-y-1.5">
                  {project.implementationHighlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#77736C]"
                    >
                      <span className="mt-2 h-px w-2.5 shrink-0 bg-[#C5A46D]/60" />
                      <span className="text-[#B8B3AA]">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <p className="font-mono text-[11px] text-[#77736C]">
                  {project.stack.join(' · ')}
                </p>
                <ProjectLinks
                  project={project}
                  onViewCaseStudy={() => setActiveCaseStudyProject(project)}
                />
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <ProjectCaseStudyModal
        project={activeCaseStudyProject}
        onClose={() => setActiveCaseStudyProject(null)}
      />
    </SectionWrapper>
  );
};
