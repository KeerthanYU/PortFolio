import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  accentWord?: string;
  description?: string;
  align?: 'left' | 'split';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  index,
  eyebrow,
  title,
  accentWord,
  description,
  align = 'split',
}) => {
  const renderTitle = () => {
    if (!accentWord || !title.includes(accentWord)) {
      return title;
    }
    const parts = title.split(accentWord);
    return (
      <>
        {parts[0]}
        <span className="text-gradient-accent">{accentWord}</span>
        {parts.slice(1).join(accentWord)}
      </>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={
        align === 'split'
          ? 'mb-14 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end'
          : 'mb-12 max-w-3xl'
      }
    >
      <div className={align === 'split' ? 'lg:col-span-7' : ''}>
        <div className="mb-3 flex items-center gap-3">
          <span className="font-mono text-xs tracking-[0.2em] text-cyan-400">{index}</span>
          <span className="h-px w-8 bg-gradient-to-r from-cyan-400/70 to-transparent" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-400">
            {eyebrow}
          </span>
        </div>
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#F8FAFC] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
          {renderTitle()}
        </h2>
      </div>
      {description && (
        <p
          className={
            align === 'split'
              ? 'text-sm leading-relaxed text-[#94A3B8] sm:text-base lg:col-span-5 lg:pl-6'
              : 'mt-4 text-sm leading-relaxed text-[#94A3B8] sm:text-base'
          }
        >
          {description}
        </p>
      )}
    </motion.div>
  );
};
