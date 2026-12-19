import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Database,
  Layers,
  Lock,
  Monitor,
  Server,
  ShieldCheck,
  SunMedium,
  X,
} from 'lucide-react';
import type { ProjectItem } from '@/data/projects';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  onClose,
}) => {
  const caseStudy = project?.caseStudy;
  const [selectedScreenIdx, setSelectedScreenIdx] = useState(0);

  useEffect(() => {
    setSelectedScreenIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project || !caseStudy) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [project, caseStudy, onClose]);

  const activeScreen = caseStudy?.screenshots[selectedScreenIdx] ?? caseStudy?.screenshots[0];

  const modalTree = (
    <AnimatePresence>
      {project && caseStudy && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          data-testid="case-study-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#080808]/92 p-3 backdrop-blur-md sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[6px] border border-[rgba(245,241,232,0.16)] bg-[#101010] shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
          >
            {/* Sticky Editorial Top Bar */}
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(245,241,232,0.12)] bg-[#0C0C0C] px-5 py-4 sm:px-8">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                  <span className="text-[#C5A46D]">{project.index} / CASE STUDY</span>
                  <span className="text-[#77736C]">·</span>
                  <span className="uppercase tracking-[0.14em] text-[#A7A29A]">
                    {caseStudy.domainSubtitle}
                  </span>
                </div>
                <h3
                  id="case-study-modal-title"
                  className="mt-1 font-display text-xl font-medium tracking-[-0.02em] text-[#F5F1E8] sm:text-2xl"
                >
                  {caseStudy.fullTitle}
                </h3>
              </div>

              <button
                type="button"
                data-testid="close-case-study-btn"
                onClick={onClose}
                aria-label="Close project case study"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-[rgba(245,241,232,0.16)] bg-[#171717] text-[#A7A29A] transition-colors hover:border-[#C5A46D] hover:text-[#F5F1E8]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Case Study Content */}
            <div
              data-lenis-prevent
              className="flex-1 space-y-10 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8"
            >
              {/* 01. Overview */}
              <section aria-labelledby="cs-overview">
                <div className="mb-3 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                  <SunMedium size={14} />
                  <h4 id="cs-overview">01 — Project Overview</h4>
                </div>
                <p className="text-sm leading-[1.75] text-[#F5F1E8]/90 sm:text-[15px]">
                  {caseStudy.overview}
                </p>
              </section>

              {/* 02 & 03. Problem Statement vs Proposed Solution */}
              <section
                aria-label="Problem statement and proposed solution"
                className="grid grid-cols-1 gap-6 border-y border-[rgba(245,241,232,0.1)] py-7 md:grid-cols-2"
              >
                <div className="rounded-[4px] border border-[rgba(245,241,232,0.1)] bg-[#080808] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C66B38]">
                    02 — Problem Statement
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#B8B3AA]">
                    {caseStudy.problemStatement}
                  </p>
                </div>

                <div className="rounded-[4px] border border-[rgba(197,164,109,0.28)] bg-[#080808] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5A46D]">
                    03 — Proposed Solution
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#F5F1E8]/90">
                    {caseStudy.proposedSolution}
                  </p>
                </div>
              </section>

              {/* 04. System Architecture */}
              <section aria-labelledby="cs-architecture">
                <div className="mb-3 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                  <Layers size={14} />
                  <h4 id="cs-architecture">04 — System Architecture</h4>
                </div>
                <p className="mb-5 text-sm leading-relaxed text-[#A7A29A]">
                  {caseStudy.architectureSummary}
                </p>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {caseStudy.architectureLayers.map((layer, idx) => (
                    <div
                      key={layer.layer}
                      className="flex flex-col justify-between rounded-[4px] border border-[rgba(245,241,232,0.12)] bg-[#141414] p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-[10px] text-[#C5A46D]">
                          <span>TIER 0{idx + 1}</span>
                          {idx === 0 ? (
                            <Monitor size={13} />
                          ) : idx === 1 ? (
                            <Server size={13} />
                          ) : (
                            <Database size={13} />
                          )}
                        </div>
                        <h5 className="mt-2 font-display text-base font-medium text-[#F5F1E8]">
                          {layer.layer}
                        </h5>
                        <p className="mt-2 text-xs leading-relaxed text-[#A7A29A]">
                          {layer.summary}
                        </p>
                      </div>

                      <ul className="mt-4 space-y-1.5 border-t border-[rgba(245,241,232,0.08)] pt-3">
                        {layer.components.map((comp) => (
                          <li
                            key={comp}
                            className="flex items-center gap-2 font-mono text-[11px] text-[#F5F1E8]/85"
                          >
                            <ArrowRight size={10} className="shrink-0 text-[#C5A46D]" />
                            <span>{comp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* 05. Database Design */}
              <section aria-labelledby="cs-database" className="border-t border-[rgba(245,241,232,0.1)] pt-7">
                <div className="mb-3 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                  <Database size={14} />
                  <h4 id="cs-database">05 — Relational Database Design (MySQL)</h4>
                </div>
                <p className="mb-5 text-sm leading-relaxed text-[#A7A29A]">
                  {caseStudy.databaseSummary}
                </p>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {caseStudy.databaseTables.map((table) => (
                    <div
                      key={table.tableNumber}
                      className="rounded-[4px] border border-[rgba(245,241,232,0.11)] bg-[#080808] p-4"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#C5A46D]">TABLE {table.tableNumber}</span>
                        <span className="text-[#77736C]">MySQL</span>
                      </div>
                      <h5 className="mt-1.5 font-display text-sm font-medium text-[#F5F1E8]">
                        {table.name}
                      </h5>
                      <p className="mt-2 text-xs leading-relaxed text-[#B8B3AA]">
                        {table.role}
                      </p>
                      <p className="mt-2.5 border-t border-[rgba(245,241,232,0.08)] pt-2 font-mono text-[10px] leading-relaxed text-[#77736C]">
                        <span className="text-[#C66B38]">Integrity:</span> {table.safeguards}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-[4px] border border-[rgba(197,164,109,0.22)] bg-[#141414] p-4">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5A46D]">
                    Constraints, Keys &amp; Triggers
                  </p>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {caseStudy.databaseSafeguards.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B8B3AA]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#C5A46D]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 06. Key Features */}
              <section aria-labelledby="cs-features" className="border-t border-[rgba(245,241,232,0.1)] pt-7">
                <div className="mb-4 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                  <ShieldCheck size={14} />
                  <h4 id="cs-features">06 — Key Features Across Roles &amp; Core Systems</h4>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {caseStudy.featureGroups.map((group) => (
                    <div
                      key={group.number}
                      className="rounded-[4px] border border-[rgba(245,241,232,0.1)] bg-[#0A0A0A] p-5"
                    >
                      <div className="flex items-center justify-between border-b border-[rgba(245,241,232,0.08)] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[#C5A46D]">{group.number}</span>
                          <h5 className="font-display text-base font-medium text-[#F5F1E8]">
                            {group.title}
                          </h5>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C66B38]">
                          {group.roleTag}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B8B3AA]"
                          >
                            <span className="mt-2 h-px w-2.5 shrink-0 bg-[#C5A46D]/60" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* 07. Technologies Used */}
              <section aria-labelledby="cs-stack" className="border-t border-[rgba(245,241,232,0.1)] pt-7">
                <div className="mb-4 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                  <Lock size={14} />
                  <h4 id="cs-stack">07 — Technologies &amp; Security Stack</h4>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {caseStudy.techStackGroups.map((group) => (
                    <div
                      key={group.category}
                      className="rounded-[4px] border border-[rgba(245,241,232,0.1)] bg-[#080808] p-4"
                    >
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5A46D]">
                        {group.category}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {group.items.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-[3px] border border-[rgba(245,241,232,0.12)] bg-[#141414] px-2 py-1 font-mono text-[10px] text-[#F5F1E8]/85"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 08. Challenges & Implementation */}
              <section aria-labelledby="cs-challenges" className="border-t border-[rgba(245,241,232,0.1)] pt-7">
                <p
                  id="cs-challenges"
                  className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]"
                >
                  08 — Engineering Challenges &amp; Implementation
                </p>
                <div className="space-y-3.5">
                  {caseStudy.challenges.map((entry) => (
                    <div
                      key={entry.title}
                      className="rounded-[4px] border border-[rgba(245,241,232,0.1)] bg-[#141414] p-4 sm:p-5"
                    >
                      <h5 className="font-display text-sm font-medium text-[#F5F1E8] sm:text-base">
                        {entry.title}
                      </h5>
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C66B38]">
                            Challenge
                          </span>
                          <p className="mt-1 text-xs leading-relaxed text-[#A7A29A]">
                            {entry.challenge}
                          </p>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C5A46D]">
                            Implementation
                          </span>
                          <p className="mt-1 text-xs leading-relaxed text-[#B8B3AA]">
                            {entry.implementation}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 09. Application Screenshots / UI Preview Placeholders */}
              {activeScreen && (
                <section aria-labelledby="cs-screenshots" className="border-t border-[rgba(245,241,232,0.1)] pt-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <p
                      id="cs-screenshots"
                      className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]"
                    >
                      09 — Dashboard Previews &amp; Screenshot Slots
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {caseStudy.screenshots.map((screen, idx) => (
                        <button
                          key={screen.id}
                          type="button"
                          onClick={() => setSelectedScreenIdx(idx)}
                          className={`border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
                            selectedScreenIdx === idx
                              ? 'border-[#C5A46D] bg-[#171717] text-[#F5F1E8]'
                              : 'border-[rgba(245,241,232,0.12)] text-[#77736C] hover:text-[#F5F1E8]'
                          }`}
                        >
                          {screen.id}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[4px] border border-[rgba(245,241,232,0.12)] bg-[#080808] p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(245,241,232,0.08)] pb-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C5A46D]">
                          {activeScreen.roleLabel}
                        </p>
                        <h5 className="mt-0.5 font-display text-base font-medium text-[#F5F1E8]">
                          {activeScreen.title}
                        </h5>
                      </div>
                      <span className="rounded-[3px] border border-[rgba(245,241,232,0.12)] bg-[#141414] px-2.5 py-1 font-mono text-[10px] text-[#A7A29A]">
                        {activeScreen.imageUrl ? 'Application Screenshot' : 'Visual Placeholder Ready'}
                      </span>
                    </div>

                    {activeScreen.imageUrl ? (
                      <img
                        src={activeScreen.imageUrl}
                        alt={activeScreen.title}
                        className="w-full rounded-[3px] border border-[rgba(245,241,232,0.1)] object-cover"
                      />
                    ) : (
                      <div className="grid grid-cols-1 gap-3 py-2 sm:grid-cols-2">
                        {activeScreen.modules.map((mod, mIdx) => (
                          <div
                            key={mod}
                            className="flex items-center justify-between rounded-[3px] border border-[rgba(245,241,232,0.08)] bg-[#111111] px-4 py-3"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-[10px] text-[#C5A46D]">
                                0{mIdx + 1}
                              </span>
                              <span className="text-xs text-[#F5F1E8]">{mod}</span>
                            </div>
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C66B38]" />
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="mt-3 font-mono text-[11px] text-[#77736C]">
                      {activeScreen.caption}
                    </p>
                  </div>
                </section>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(modalTree, document.body);
};
