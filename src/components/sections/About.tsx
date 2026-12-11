import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Layers, Sparkles, Terminal } from 'lucide-react';
import { profileData } from '@/data/profile';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';

const engineeringPillars = [
  {
    icon: Sparkles,
    title: 'Applied AI & Generative Workflows',
    description:
      'Building practical inference systems with Google Gemini, Groq, Hugging Face, and Scikit-learn pipelines.',
    accent: 'text-cyan-400',
  },
  {
    icon: Layers,
    title: 'Full-Stack Product Architecture',
    description:
      'Shipping modular React + Vite frontends backed by Node.js, Express, MongoDB, and Firebase Realtime services.',
    accent: 'text-violet-400',
  },
  {
    icon: Cpu,
    title: 'Real-Time IoT & Edge Telemetry',
    description:
      'Engineering fault-tolerant mobile & ESP32 monitoring pipelines with Riverpod state machines and TinyML.',
    accent: 'text-blue-400',
  },
  {
    icon: Terminal,
    title: 'Algorithmic & Systems Rigor',
    description:
      'Daily Java & C++ DSA practice grounded in Operating Systems, DBMS, Networks, and DAA foundations.',
    accent: 'text-cyan-300',
  },
];

export const About: React.FC = () => {
  return (
    <SectionWrapper id="about">
      <SectionHeading
        index="01"
        eyebrow="Engineering Identity"
        title="Designing reliable software at the intersection of AI and systems."
        accentWord="intersection of AI and systems"
        description="Grounded in computer science fundamentals, driven by practical execution from prototype to production."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Editorial Narrative & Pillars */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-8 lg:col-span-7"
        >
          <div className="space-y-4 text-base leading-relaxed text-[#CBD5E1]/90 sm:text-[17px]">
            {profileData.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx} className={idx === 0 ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'}>
                {paragraph}
              </p>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {engineeringPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.06 * idx }}
                  className="panel-surface-interactive rounded-2xl p-5"
                >
                  <div className="mb-3 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
                      <Icon size={16} className={pillar.accent} />
                    </span>
                    <h3 className="text-sm font-semibold text-[#F8FAFC]">{pillar.title}</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[#94A3B8]">{pillar.description}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Telemetry & Credentials Panel */}
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="panel-surface relative h-full overflow-hidden rounded-3xl p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.18),transparent_70%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.16),transparent_70%)]"
            />

            <div className="relative z-10 flex h-full flex-col justify-between gap-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
                    Profile Telemetry
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    ACTIVE BUILDER
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {profileData.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#030303]/65 p-4"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        {metric.label}
                      </p>
                      <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8FAFC]">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-slate-400">
                        {metric.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#030303]/75 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-violet-300">
                  Current Engineering Focus
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Java-based DSA problem-solving patterns, scalable Express/MongoDB backend architecture, Generative AI workflows, and real-time systems engineering.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Java DSA', 'Generative AI', 'Full-Stack Systems', 'GSoC Prep'].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-300"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      </div>
    </SectionWrapper>
  );
};
