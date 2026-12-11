import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  Database,
  GitBranch,
  LineChart,
  Lock,
  Network,
  Server,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { FaJava } from 'react-icons/fa';
import {
  SiC,
  SiCplusplus,
  SiFirebase,
  SiFlutter,
  SiGit,
  SiHtml5,
  SiHuggingface,
  SiJavascript,
  SiMongodb,
  SiNodedotjs,
  SiNumpy,
  SiPandas,
  SiPython,
  SiPytorch,
  SiReact,
  SiScikitlearn,
} from 'react-icons/si';
import { skillCategories, type ProficiencyLevel, type SkillCategory } from '@/data/skills';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';

const renderSkillIcon = (iconKey: string) => {
  const iconClass = 'h-5 w-5';
  switch (iconKey) {
    case 'java':
      return <FaJava className={`${iconClass} text-orange-400`} />;
    case 'python':
      return <SiPython className={`${iconClass} text-sky-400`} />;
    case 'cpp':
      return <SiCplusplus className={`${iconClass} text-cyan-400`} />;
    case 'javascript':
      return <SiJavascript className={`${iconClass} text-yellow-300`} />;
    case 'c':
      return <SiC className={`${iconClass} text-slate-300`} />;
    case 'html':
      return <SiHtml5 className={`${iconClass} text-orange-400`} />;
    case 'sql':
    case 'dbms':
      return <Database className={`${iconClass} text-blue-400`} />;
    case 'gemini':
      return <Sparkles className={`${iconClass} text-cyan-300`} />;
    case 'pandas':
      return <SiPandas className={`${iconClass} text-violet-300`} />;
    case 'sklearn':
      return <SiScikitlearn className={`${iconClass} text-amber-300`} />;
    case 'huggingface':
      return <SiHuggingface className={`${iconClass} text-yellow-300`} />;
    case 'matplotlib':
      return <SiNumpy className={`${iconClass} text-sky-300`} />;
    case 'pytorch':
      return <SiPytorch className={`${iconClass} text-orange-400`} />;
    case 'react':
      return <SiReact className={`${iconClass} text-cyan-400`} />;
    case 'nodejs':
      return <SiNodedotjs className={`${iconClass} text-emerald-400`} />;
    case 'firebase':
      return <SiFirebase className={`${iconClass} text-amber-400`} />;
    case 'mongodb':
      return <SiMongodb className={`${iconClass} text-emerald-400`} />;
    case 'flutter':
      return <SiFlutter className={`${iconClass} text-sky-400`} />;
    case 'git':
      return <SiGit className={`${iconClass} text-orange-400`} />;
    case 'chip':
      return <Cpu className={`${iconClass} text-cyan-300`} />;
    case 'tools':
      return <Wrench className={`${iconClass} text-slate-300`} />;
    case 'dsa':
    case 'daa':
      return <GitBranch className={`${iconClass} text-cyan-300`} />;
    case 'os':
      return <Server className={`${iconClass} text-blue-400`} />;
    case 'crypto':
      return <Lock className={`${iconClass} text-violet-400`} />;
    case 'stats':
      return <LineChart className={`${iconClass} text-cyan-400`} />;
    default:
      return <Terminal className={`${iconClass} text-slate-300`} />;
  }
};

const levelBadgeStyles: Record<ProficiencyLevel, string> = {
  'Hands-On': 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
  Experienced: 'border-blue-400/30 bg-blue-500/10 text-blue-300',
  'Project-Built': 'border-violet-400/30 bg-violet-500/10 text-violet-300',
  Exploring: 'border-slate-500/35 bg-slate-500/10 text-slate-300',
};

export const Skills: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('all');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const visibleCategories: SkillCategory[] =
    selectedId === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === selectedId);

  return (
    <SectionWrapper id="skills">
      <SectionHeading
        index="03"
        eyebrow="Technical Stack & Depth"
        title="Tools chosen for clarity, performance, and honest mastery."
        accentWord="honest mastery"
        description="Organized by engineering domain with transparent distinction between hands-on stacks, project-built tooling, and emerging technologies."
      />

      {/* Filter Bar + Proficiency Legend */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-center">
        <div role="tablist" aria-label="Skill categories" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={selectedId === 'all'}
            onClick={() => setSelectedId('all')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
              selectedId === 'all'
                ? 'border border-cyan-400/45 bg-cyan-500/15 text-white shadow-[0_0_20px_-6px_rgba(6,182,212,0.5)]'
                : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
            }`}
          >
            All Domains
          </button>
          {skillCategories.map((cat) => {
            const active = selectedId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'border border-cyan-400/45 bg-cyan-500/15 text-white shadow-[0_0_20px_-6px_rgba(6,182,212,0.5)]'
                    : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* Honest Proficiency Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono uppercase tracking-[0.14em] text-slate-500">Depth:</span>
          {(['Hands-On', 'Experienced', 'Project-Built', 'Exploring'] as ProficiencyLevel[]).map(
            (lvl) => (
              <span
                key={lvl}
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${levelBadgeStyles[lvl]}`}
              >
                {lvl}
              </span>
            )
          )}
        </div>
      </div>

      {/* Categorized Interactive Panels */}
      <div className="space-y-8">
        {visibleCategories.map((category, catIdx) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: catIdx * 0.05 }}
            className="panel-surface relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs text-cyan-400">{category.index}</span>
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                    {category.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">{category.subtitle}</p>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                <Network size={13} className="text-cyan-400/70" />
                <span>{category.items.length} Capabilities</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {category.items.map((item) => {
                const isHovered = hoveredSkill === `${category.id}-${item.name}`;
                return (
                  <div
                    key={item.name}
                    onMouseEnter={() => setHoveredSkill(`${category.id}-${item.name}`)}
                    onMouseLeave={() => setHoveredSkill(null)}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-300 ${
                      isHovered
                        ? ' -translate-y-0.5 border-cyan-400/40 bg-[#111829] shadow-[0_14px_34px_-16px_rgba(6,182,212,0.35)]'
                        : 'border-white/[0.08] bg-[#030303]/65 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#080B14] transition-transform duration-300 group-hover:scale-105">
                          {renderSkillIcon(item.iconKey)}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${levelBadgeStyles[item.level]}`}
                        >
                          {item.level}
                        </span>
                      </div>

                      <h4 className="mt-3.5 text-sm font-semibold text-[#F8FAFC]">
                        {item.name}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                        {item.note}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
};
