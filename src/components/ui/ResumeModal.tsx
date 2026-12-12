import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { profileData } from '@/data/profile';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const pdfViewerSrc = `${profileData.resumeUrl}#view=FitH`;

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/90 p-3 backdrop-blur-md sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-[6px] border border-[rgba(245,241,232,0.16)] bg-[#101010] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            {/* Modal Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(245,241,232,0.12)] px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[rgba(245,241,232,0.14)] bg-[#171717] text-[#C5A46D]">
                  <FileText size={16} />
                </span>
                <div>
                  <h3 id="resume-modal-title" className="font-display text-sm font-medium text-[#F5F1E8]">
                    {profileData.name} — Resume.pdf
                  </h3>
                  <p className="font-mono text-[11px] text-[#A7A29A]">
                    Actual PDF document view
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={profileData.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[rgba(245,241,232,0.18)] bg-transparent px-3 py-1.5 text-xs font-medium text-[#F5F1E8] transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">Open in Tab</span>
                </a>

                <a
                  href={profileData.resumeUrl}
                  download="Keerthan_YU_Resume.pdf"
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-medium text-[#080808] transition hover:bg-[#C66B38] hover:text-[#F5F1E8]"
                >
                  <Download size={13} />
                  <span>Download PDF</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume PDF viewer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[rgba(245,241,232,0.14)] text-[#A7A29A] transition hover:border-[#C5A46D] hover:text-[#F5F1E8]"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Embedded Native PDF Document Viewport */}
            <div className="relative flex-1 bg-[#171717]">
              <object
                data={pdfViewerSrc}
                type="application/pdf"
                className="h-full w-full"
                aria-label={`${profileData.name} Resume PDF`}
              >
                <iframe
                  src={pdfViewerSrc}
                  title={`${profileData.name} Resume PDF`}
                  className="h-full w-full border-0"
                />
                <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                  <p className="max-w-md text-sm text-[#A7A29A]">
                    Your browser does not support inline PDF rendering in this view. Use the buttons below to open or download the PDF directly.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={profileData.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-[4px] border border-[rgba(245,241,232,0.22)] px-4 py-2 text-xs font-medium text-[#F5F1E8] hover:border-[#C5A46D] hover:text-[#C5A46D]"
                    >
                      <ExternalLink size={14} />
                      Open PDF
                    </a>
                    <a
                      href={profileData.resumeUrl}
                      download="Keerthan_YU_Resume.pdf"
                      className="inline-flex items-center gap-2 rounded-[4px] bg-[#F5F1E8] px-4 py-2 text-xs font-medium text-[#080808] hover:bg-[#C66B38] hover:text-[#F5F1E8]"
                    >
                      <Download size={14} />
                      Download PDF
                    </a>
                  </div>
                </div>
              </object>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
