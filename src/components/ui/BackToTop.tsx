import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

interface BackToTopProps {
  visible: boolean;
  onClick: () => void;
}

export const BackToTop: React.FC<BackToTopProps> = ({ visible, onClick }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={onClick}
          aria-label="Scroll back to top"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.22 }}
          className="fixed right-5 bottom-6 z-30 flex h-10 w-10 items-center justify-center rounded-[3px] border border-[rgba(245,241,232,0.18)] bg-[#111111]/95 text-[#B8B3AA] transition-colors duration-200 hover:border-[#C5A46D] hover:text-[#C5A46D] sm:right-8 sm:bottom-8"
        >
          <ArrowUp size={16} />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
