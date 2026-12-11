import React from 'react';
import { motion } from 'framer-motion';
import { profileData } from '@/data/profile';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';

const engineeringFocus = [
  {
    index: '01',
    title: 'Applied AI & Generative Systems',
    detail:
      'Building context-aware workflows with Google Gemini, Groq, Hugging Face, and Scikit-learn pipelines.',
  },
  {
    index: '02',
    title: 'Full-Stack Web Engineering',
    detail:
      'Architecting modular React interfaces backed by Node.js, Express, MongoDB, and Firebase services.',
  },
  {
    index: '03',
    title: 'Real-Time IoT & Telemetry',
    detail:
      'Designing resilient caregiver monitoring and partial-payload Riverpod state machines for ESP32 devices.',
  },
  {
    index: '04',
    title: 'Algorithms & CS Discipline',
    detail:
      'Daily Java and C++ DSA practice grounded in Operating Systems, DBMS, Cryptography, and DAA.',
  },
];

export const About: React.FC = () => {
  return (
    <SectionWrapper id="about" atmosphere="charcoal">
      <SectionHeading
        index="01"
        eyebrow="Profile & Philosophy"
        title="Software engineering anchored in discipline and clarity."
        accentWord="discipline and clarity"
        description="A Computer Science undergraduate balancing academic rigor, applied AI training, and practical full-stack execution."
      />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Typographic Dossier Ledger (No rounded cards) */}
        <motion.aside
          initial={{ opacity: 0, x: -14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
            Profile Dossier
          </p>

          <dl className="divide-y divide-[rgba(245,241,232,0.12)] border-y border-[rgba(245,241,232,0.12)]">
            {profileData.metrics.map((metric) => (
              <div
                key={metric.label}
                className="flex items-baseline justify-between gap-4 py-5"
              >
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#77736C]">
                    {metric.label}
                  </dt>
                  <dd className="mt-1 text-xs text-[#B8B3AA]">{metric.detail}</dd>
                </div>
                <dd className="shrink-0 font-display text-xl font-medium tracking-tight text-[#F5F1E8] sm:text-2xl">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 border-l border-[#C66B38]/70 pl-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C66B38]">
              Current Focus
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#B8B3AA]">
              Java-based DSA patterns, backend engineering, applied AI/ML systems, and software-engineering interview readiness.
            </p>
          </div>
        </motion.aside>

        {/* Right: Editorial Biography & Focus Index */}
        <motion.div
          initial={{ opacity: 0, x: 14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="space-y-5 text-base leading-[1.75] text-[#B8B3AA] sm:text-[17px]">
            {profileData.aboutParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={idx === 0 ? 'text-lg font-normal text-[#F5F1E8] sm:text-xl sm:leading-relaxed' : ''}
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-12 border-t border-[rgba(245,241,232,0.12)] pt-8">
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.16em] text-[#77736C]">
              Core Engineering Practice
            </p>
            <div className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2">
              {engineeringFocus.map((item) => (
                <div key={item.index} className="group">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-[#C5A46D]">{item.index}</span>
                    <h3 className="font-display text-base font-medium text-[#F5F1E8] transition-colors group-hover:text-[#C5A46D]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#77736C] sm:text-[13px]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </SectionWrapper>
  );
};
