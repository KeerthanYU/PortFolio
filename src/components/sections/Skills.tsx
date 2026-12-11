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
  SiApachenetbeanside,
  SiC,
  SiCplusplus,
  SiCss,
  SiFirebase,
  SiFlutter,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiNumpy,
  SiPandas,
  SiPython,
  SiPytorch,
  SiReact,
  SiScikitlearn,
  SiTensorflow,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { skillCategories, type ProficiencyLevel, type SkillCategory } from '@/data/skills';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';

const renderSkillIcon = (iconKey: string) => {
  const iconClass = 'h-4 w-4 shrink-0 text-[#77736C] transition-colors duration-200 group-hover:text-[#C5A46D]';
  switch (iconKey) {
    case 'java':
      return <FaJava className={iconClass} />;
    case 'python':
      return <SiPython className={iconClass} />;
    case 'cpp':
      return <SiCplusplus className={iconClass} />;
    case 'javascript':
      return <SiJavascript className={iconClass} />;
    case 'c':
      return <SiC className={iconClass} />;
    case 'html':
      return <SiHtml5 className={iconClass} />;
    case 'css':
      return <SiCss className={iconClass} />;
    case 'sql':
      return <Database className={iconClass} />;
    case 'gemini':
      return <Sparkles className={iconClass} />;
    case 'pandas':
      return <SiPandas className={iconClass} />;
    case 'numpy':
      return <SiNumpy className={iconClass} />;
    case 'sklearn':
      return <SiScikitlearn className={iconClass} />;
    case 'matplotlib':
      return <LineChart className={iconClass} />;
    case 'pytorch':
      return <SiPytorch className={iconClass} />;
    case 'tensorflow':
      return <SiTensorflow className={iconClass} />;
    case 'react':
      return <SiReact className={iconClass} />;
    case 'firebase':
      return <SiFirebase className={iconClass} />;
    case 'flutter':
      return <SiFlutter className={iconClass} />;
    case 'git':
      return <SiGit className={iconClass} />;
    case 'github':
      return <SiGithub className={iconClass} />;
    case 'vscode':
      return <VscVscode className={iconClass} />;
    case 'netbeans':
      return <SiApachenetbeanside className={iconClass} />;
    case 'dsa':
    case 'daa':
      return <GitBranch className={iconClass} />;
    case 'os':
      return <Server className={iconClass} />;
    case 'crypto':
      return <Lock className={iconClass} />;
    case 'stats':
      return <LineChart className={iconClass} />;
    case 'network':
      return <Network className={iconClass} />;
    case 'chip':
      return <Cpu className={iconClass} />;
    case 'tools':
      return <Wrench className={iconClass} />;
    default:
      return <Terminal className={iconClass} />;
  }
};

const levelLabelClass: Record<ProficiencyLevel, string> = {
  Core: 'text-[#C5A46D]',
  Applied: 'text-[#B8B3AA]',
  'Project-Built': 'text-[#C66B38]',
  Exploring: 'text-[#77736C]',
};

export const Skills: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('all');

  const visibleCategories: SkillCategory[] =
    selectedId === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === selectedId);

  return (
    <SectionWrapper id="skills" atmosphere="charcoal">
      <SectionHeading
        index="03"
        eyebrow="Technical Stack"
        title="Disciplined breadth across languages, AI, and systems."
        accentWord="languages, AI, and systems"
        description="Structured into four core engineering pillars with transparent distinction between daily tools, project-applied stacks, and active exploration."
      />

      {/* Restrained Editorial Category Filter */}
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[rgba(245,241,232,0.12)] pb-5 sm:flex-row sm:items-center">
        <div role="tablist" aria-label="Skill categories" className="flex flex-wrap gap-x-6 gap-y-2">
          <button
            type="button"
            role="tab"
            aria-selected={selectedId === 'all'}
            onClick={() => setSelectedId('all')}
            className={`border-b pb-1 text-xs font-medium transition-colors ${
              selectedId === 'all'
                ? 'border-[#C5A46D] text-[#C5A46D]'
                : 'border-transparent text-[#77736C] hover:text-[#F5F1E8]'
            }`}
          >
            All Categories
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
                className={`border-b pb-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#C5A46D] text-[#C5A46D]'
                    : 'border-transparent text-[#77736C] hover:text-[#F5F1E8]'
                }`}
              >
                {cat.index} — {cat.title}
              </button>
            );
          })}
        </div>

        <p className="font-mono text-[11px] text-[#77736C]">
          Depth: <span className="text-[#C5A46D]">Core</span> ·{' '}
          <span className="text-[#B8B3AA]">Applied</span> ·{' '}
          <span className="text-[#C66B38]">Project-Built</span> ·{' '}
          <span>Exploring</span>
        </p>
      </div>

      {/* Clean Editorial Numbered Categories */}
      <div className="divide-y divide-[rgba(245,241,232,0.12)]">
        {visibleCategories.map((category, catIdx) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: catIdx * 0.05 }}
            className="grid grid-cols-1 gap-8 py-12 first:pt-2 last:pb-2 lg:grid-cols-12 lg:gap-12"
          >
            {/* Left Editorial Category Title */}
            <div className="lg:col-span-4">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl italic text-[#C5A46D]">
                  {category.index}
                </span>
                <h3 className="font-display text-[1.45rem] font-medium text-[#F5F1E8] sm:text-[1.65rem]">
                  {category.title}
                </h3>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-[#A7A29A] sm:text-sm">
                {category.subtitle}
              </p>
              <span className="mt-4 inline-block h-px w-10 bg-[#C66B38]/70" />
            </div>

            {/* Right Clean Hairline Skill Table */}
            <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:col-span-8">
              {category.items.map((item) => (
                <div
                  key={item.name}
                  className="group relative border-b border-[rgba(245,241,232,0.1)] px-2 py-4 transition-colors duration-250 hover:bg-[#171717]/75"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 -bottom-px left-0 h-px origin-left scale-x-0 bg-[#C5A46D] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {renderSkillIcon(item.iconKey)}
                      <span className="font-display text-[15px] font-medium text-[#F5F1E8] transition-colors group-hover:text-[#C5A46D]">
                        {item.name}
                      </span>
                    </div>
                    <span className={`font-mono text-[10px] uppercase tracking-[0.12em] ${levelLabelClass[item.level]}`}>
                      {item.level}
                    </span>
                  </div>
                  <p className="mt-1.5 pl-6 text-[13px] leading-relaxed text-[#77736C] transition-colors group-hover:text-[#A7A29A]">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
};
