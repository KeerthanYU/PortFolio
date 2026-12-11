import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink } from 'lucide-react';
import { certifications, timelineEntries } from '@/data/experience';
import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { SectionHeading } from '@/components/ui/SectionHeading';

gsap.registerPlugin(ScrollTrigger);

const coursework = [
  'Data Structures & Algorithms',
  'Design & Analysis of Algorithms',
  'Operating Systems',
  'Database Management Systems',
  'Computer Networks',
  'Object-Oriented Programming',
  'Cryptography',
  'Digital Logic',
  'Probability & Statistics',
];

export const Experience: React.FC = () => {
  const timelineContainerRef = useRef<HTMLDivElement>(null);
  const timelineProgressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const container = timelineContainerRef.current;
    const line = timelineProgressRef.current;
    if (!container || !line) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 74%',
            end: 'bottom 80%',
            scrub: 0.4,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <SectionWrapper id="experience" atmosphere="black">
      <SectionHeading
        index="02"
        eyebrow="Experience & Education"
        title="Training, academic grounding, and technical growth."
        accentWord="academic grounding"
        description="Structured AI/ML industry preparation at Samsung Innovation Campus paired with computer science fundamentals and hackathon execution."
      />

      {/* Editorial Timeline Ledger */}
      <div ref={timelineContainerRef} className="relative pl-6 sm:pl-9">
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-0 w-px bg-[rgba(245,241,232,0.12)]"
        />
        <div
          ref={timelineProgressRef}
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-0 w-px origin-top bg-[#C5A46D]"
        />

        <div className="divide-y divide-[rgba(245,241,232,0.12)]">
          {timelineEntries.map((entry, idx) => {
            const isFeatured = entry.id === 'sic-2026';
            return (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                className={`relative grid grid-cols-1 gap-6 py-10 first:pt-2 lg:grid-cols-12 lg:gap-10 ${
                  isFeatured ? 'lg:py-12' : ''
                }`}
              >
                {/* Minimal gold node marker on the timeline rail */}
                <span
                  aria-hidden="true"
                  className={`absolute top-12 -left-[28.5px] h-2.5 w-2.5 rounded-full border sm:-left-[40.5px] ${
                    isFeatured
                      ? 'border-[#C66B38] bg-[#C66B38]'
                      : 'border-[#C5A46D] bg-[#080808]'
                  } ${idx === 0 ? 'top-3.5' : ''}`}
                />

                {/* Left Metadata Column */}
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="text-[#C5A46D]">{entry.index}</span>
                    <span className="text-[#77736C]">/</span>
                    <span className="uppercase tracking-[0.14em] text-[#B8B3AA]">
                      {entry.category}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs text-[#77736C]">{entry.period}</p>
                  {entry.location && (
                    <p className="mt-1 font-mono text-[11px] text-[#77736C]">
                      {entry.location}
                    </p>
                  )}
                  {isFeatured && (
                    <span className="mt-3 inline-block border-b border-[#C66B38] pb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C66B38]">
                      Featured Program
                    </span>
                  )}
                </div>

                {/* Right Editorial Content Column */}
                <div className="lg:col-span-8">
                  <h3 className="font-display text-[1.45rem] font-medium leading-[1.2] tracking-[-0.02em] text-[#F5F1E8] sm:text-[1.75rem]">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#C5A46D]">{entry.organization}</p>

                  <p className="mt-4 text-sm leading-relaxed text-[#B8B3AA] sm:text-[15px]">
                    {entry.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {entry.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-xs leading-relaxed text-[#B8B3AA] sm:text-sm"
                      >
                        <span className="mt-2 h-px w-3 shrink-0 bg-[#C5A46D]/70" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-5 font-mono text-[11px] text-[#77736C]">
                    {entry.tags.join(' · ')}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Coursework Index Band */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="mt-14 grid grid-cols-1 gap-6 border-y border-[rgba(245,241,232,0.12)] py-8 lg:grid-cols-12 lg:items-baseline"
      >
        <div className="lg:col-span-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
            Academic Coursework
          </p>
          <p className="mt-1 text-xs text-[#77736C]">
            B.E. Computer Science &amp; Engineering · 9.61 CGPA
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2.5 lg:col-span-8">
          {coursework.map((course) => (
            <span
              key={course}
              className="text-sm text-[#B8B3AA] transition-colors hover:text-[#F5F1E8]"
            >
              {course}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Architectural Certifications Ledger */}
      <div className="mt-16">
        <div className="mb-6 flex items-baseline justify-between">
          <h3 className="font-display text-xl font-medium text-[#F5F1E8]">
            Certifications &amp; Technical Training
          </h3>
          <span className="font-mono text-xs text-[#77736C]">
            0{certifications.length} Completed
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[rgba(245,241,232,0.12)] border border-[rgba(245,241,232,0.12)] bg-[#111111] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {certifications.map((cert, idx) => (
            <div
              key={cert.id}
              className="flex flex-col justify-between p-6 transition-colors duration-300 hover:bg-[#171717]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                  <span className="text-[#C5A46D]">0{idx + 1}</span>
                  <span className="text-[#77736C]">{cert.area}</span>
                </div>
                <h4 className="mt-3 font-display text-base font-medium text-[#F5F1E8]">
                  {cert.title}
                </h4>
                <p className="mt-2.5 text-xs leading-relaxed text-[#B8B3AA]">
                  {cert.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[rgba(245,241,232,0.1)] pt-3.5">
                <p className="font-mono text-[11px] text-[#77736C]">
                  {cert.skillsCovered.join(' · ')}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[#B8B3AA]">{cert.status}</span>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C5A46D] hover:text-[#F5F1E8]"
                    >
                      Verify <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};
