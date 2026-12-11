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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/88 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[4px] border border-[rgba(245,241,232,0.16)] bg-[#111111]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(245,241,232,0.12)] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center border border-[rgba(245,241,232,0.14)] bg-[#171717] text-[#C5A46D]">
                  <FileText size={16} />
                </span>
                <div>
                  <h3 id="resume-modal-title" className="text-sm font-medium text-[#F5F1E8]">
                    {profileData.name} — Curriculum Vitae
                  </h3>
                  <p className="font-mono text-[11px] text-[#77736C]">
                    {hasPdfAsset
                      ? 'Verified PDF asset available'
                      : 'Interactive CV preview (place public/resume.pdf for direct download)'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {hasPdfAsset && (
                  <a
                    href={profileData.resumeUrl}
                    download="Keerthan_YU_Resume.pdf"
                    className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-medium text-[#080808] transition hover:bg-[#C66B38] hover:text-[#F5F1E8]"
                  >
                    <Download size={13} />
                    Download PDF
                  </a>
                )}
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.18)] bg-transparent px-3.5 py-1.5 text-xs font-medium text-[#F5F1E8] transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <Printer size={13} />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[rgba(245,241,232,0.12)] text-[#B8B3AA] transition hover:border-[#C5A46D] hover:text-[#F5F1E8]"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6 text-sm text-[#B8B3AA] sm:p-8">
              <div className="border-b border-[rgba(245,241,232,0.12)] pb-5">
                <h4 className="font-display text-2xl font-medium text-[#F5F1E8]">
                  {profileData.name}
                </h4>
                <p className="mt-1 font-mono text-xs text-[#77736C]">
                  {profileData.location} · {profileData.email} · github.com/KeerthanYU
                </p>
                <p className="mt-3 leading-relaxed text-[#B8B3AA]">{profileData.heroIntro}</p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h5 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                    Education
                  </h5>
                  <p className="mt-2 font-medium text-[#F5F1E8]">{profileData.institutionFull}</p>
                  <p className="text-xs text-[#77736C]">
                    {profileData.degree} · CGPA {profileData.cgpa} (Expected {profileData.expectedGraduation})
                  </p>
                </div>

                <div>
                  <h5 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                    Experience &amp; Training
                  </h5>
                  <p className="mt-2 font-medium text-[#F5F1E8]">{timelineEntries[0].title}</p>
                  <p className="text-xs text-[#77736C]">{timelineEntries[0].period}</p>
                </div>
              </div>

              <div className="mt-6">
                <h5 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5A46D]">
                  Selected Projects
                </h5>
                <div className="mt-3 divide-y divide-[rgba(245,241,232,0.1)] border-y border-[rgba(245,241,232,0.1)]">
                  {projectsData.slice(0, 4).map((project) => (
                    <div key={project.id} className="py-3.5">
                      <p className="font-medium text-[#F5F1E8]">
                        {project.name} —{' '}
                        <span className="font-normal text-[#B8B3AA]">{project.tagline}</span>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#77736C]">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#77736C]">
                <span>Profiles linked directly in the Contact section.</span>
                <a
                  href="https://github.com/KeerthanYU"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C5A46D] hover:text-[#F5F1E8]"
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
