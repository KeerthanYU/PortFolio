import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, Printer, X } from 'lucide-react';
import { profileData } from '@/data/profile';
import { timelineEntries } from '@/data/experience';
import { projectsData } from '@/data/projects';

interface ResumeModalProps {
  open: boolean;
  hasPdfAsset: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ open, hasPdfAsset, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#080B14] shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                  <FileText size={17} />
                </span>
                <div>
                  <h3 id="resume-modal-title" className="text-sm font-semibold text-white">
                    {profileData.name} — Curriculum Vitae
                  </h3>
                  <p className="font-mono text-[11px] text-slate-400">
                    {hasPdfAsset
                      ? 'Verified PDF asset available'
                      : 'Interactive resume preview (place public/resume.pdf for direct file download)'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {hasPdfAsset && (
                  <a
                    href={profileData.resumeUrl}
                    download="Keerthan_YU_Resume.pdf"
                    className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-3.5 py-1.5 text-xs font-medium text-slate-950 transition hover:bg-cyan-400"
                  >
                    <Download size={13} />
                    Download PDF
                  </a>
                )}
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
                >
                  <Printer size={13} />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 transition hover:border-white/25 hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Scrollable Structured Resume Body */}
            <div className="overflow-y-auto p-6 text-sm text-slate-300 sm:p-8">
              <div className="border-b border-white/10 pb-5">
                <h4 className="font-display text-2xl font-bold text-white">{profileData.fullNameUppercase}</h4>
                <p className="mt-1 text-xs text-slate-400">
                  {profileData.location} • {profileData.email} • github.com/KeerthanYU • linkedin.com/in/keerthanyu
                </p>
                <p className="mt-3 leading-relaxed text-slate-300">{profileData.heroIntro}</p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h5 className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
                    Education
                  </h5>
                  <p className="mt-2 font-medium text-white">{profileData.institution}</p>
                  <p className="text-xs text-slate-400">
                    {profileData.degree} • CGPA {profileData.cgpa} (Expected {profileData.expectedGraduation})
                  </p>
                </div>

                <div>
                  <h5 className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
                    Program &amp; Experience
                  </h5>
                  <p className="mt-2 font-medium text-white">{timelineEntries[0].title}</p>
                  <p className="text-xs text-slate-400">{timelineEntries[0].period}</p>
                </div>
              </div>

              <div className="mt-6">
                <h5 className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
                  Featured Engineering Projects
                </h5>
                <div className="mt-3 space-y-3">
                  {projectsData.slice(0, 4).map((project) => (
                    <div
                      key={project.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0D111C]/70 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-white">
                          {project.name} — <span className="font-normal text-slate-400">{project.tagline}</span>
                        </p>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400">
                <span>
                  Profiles: GitHub, LinkedIn &amp; LeetCode linked directly below.
                </span>
                <a
                  href="https://github.com/KeerthanYU"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
                >
                  github.com/KeerthanYU <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
