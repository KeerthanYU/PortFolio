import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, BookOpen, Briefcase, Code2, ExternalLink, GraduationCap } from 'lucide-react';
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

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Experience':
      return Briefcase;
    case 'Education':
      return GraduationCap;
    default:
      return Code2;
  }
};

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
            start: 'top 72%',
            end: 'bottom 78%',
            scrub: 0.5,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <SectionWrapper id="experience">
      <SectionHeading
        index="02"
        eyebrow="Trajectory & Credentials"
        title="Training, academic depth, and collaborative shipping."
        accentWord="academic depth"
        description="Combining structured AI/ML mentorship at Samsung Innovation Campus with high-rigor CS coursework and hackathon execution."
      />

      {/* Interactive Timeline */}
      <div ref={timelineContainerRef} className="relative pl-6 sm:pl-10">
        {/* Background hairline */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[7px] w-px bg-white/10 sm:left-[15px]"
        />
        {/* GSAP scroll-scrubbed luminous vertical rail */}
        <div
          ref={timelineProgressRef}
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gradient-to-b from-cyan-400 via-blue-500 to-violet-500 sm:left-[15px]"
        />

        <div className="space-y-8">
          {timelineEntries.map((entry, idx) => {
            const Icon = getCategoryIcon(entry.category);
            return (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="relative"
              >
                {/* Node dot */}
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[25px] flex h-4 w-4 items-center justify-center rounded-full border border-cyan-400/60 bg-[#030303] shadow-[0_0_16px_rgba(6,182,212,0.55)] sm:-left-[33px]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                </span>

                <div className="panel-surface-interactive rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 md:flex-row md:items-center">
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan-300">
                        <Icon size={18} />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-400">
                            {entry.index} / {entry.category}
                          </span>
                          {entry.location && (
                            <span className="font-mono text-[11px] text-slate-500">
                              • {entry.location}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl">
                          {entry.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-400">{entry.organization}</p>
                      </div>
                    </div>

                    <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-white/10 bg-[#030303]/70 px-3.5 py-1 font-mono text-xs text-slate-300">
                      {entry.period}
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                    {entry.summary}
                  </p>

                  <ul className="mt-4 space-y-2.5">
                    {entry.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#94A3B8] sm:text-sm"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan-400/80" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Coursework Band */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="panel-surface mt-12 rounded-2xl p-6 sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <BookOpen size={18} className="text-violet-400" />
            <div>
              <h3 className="text-sm font-semibold text-[#F8FAFC]">
                Core Computer Science Coursework
              </h3>
              <p className="text-xs text-slate-400">
                Cambridge Institute of Technology • B.E. CSE (9.61 CGPA)
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
            Foundations
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {coursework.map((course) => (
            <span
              key={course}
              className="rounded-lg border border-white/[0.08] bg-[#030303]/70 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-violet-400/40 hover:text-white"
            >
              {course}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Certifications & Verified Training */}
      <div className="mt-14">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Award size={18} className="text-cyan-400" />
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC] sm:text-xl">
              Certifications &amp; Technical Training
            </h3>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
            0{certifications.length} Tracks
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {certifications.map((cert, idx) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.05 * idx }}
              className="panel-surface-interactive flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-400">
                    {cert.area}
                  </span>
                </div>
                <h4 className="mt-2.5 text-base font-semibold text-[#F8FAFC]">{cert.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{cert.description}</p>
              </div>

              <div className="mt-5 border-t border-white/[0.07] pt-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {cert.skillsCovered.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-400">{cert.status}</span>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
                    >
                      Verify <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};
