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
        <span className="font-serif italic font-normal text-[#C5A46D]">{accentWord}</span>
        {parts.slice(1).join(accentWord)}
      </>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={
        align === 'split'
          ? 'mb-14 grid grid-cols-1 gap-6 border-b border-[rgba(245,241,232,0.12)] pb-8 lg:grid-cols-12 lg:items-end lg:gap-8'
          : 'mb-12 max-w-3xl border-b border-[rgba(245,241,232,0.12)] pb-8'
      }
    >
      <div className={align === 'split' ? 'lg:col-span-7' : ''}>
        <div className="mb-4 flex items-center gap-3">
          <span className="font-mono text-xs text-[#C5A46D]">{index}</span>
          <span className="h-px w-6 bg-[#C5A46D]/60" />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A7A29A]">
            {eyebrow}
          </span>
        </div>
        <h2 className="font-display text-[2rem] font-normal leading-[1.08] tracking-[-0.025em] text-[#F5F1E8] sm:text-[2.625rem] lg:text-[3.25rem]">
          {renderTitle()}
        </h2>
      </div>
      {description && (
        <p
          className={
            align === 'split'
              ? 'text-[15px] leading-[1.7] text-[#A7A29A] sm:text-base lg:col-span-5 lg:pl-8'
              : 'mt-4 text-[15px] leading-[1.7] text-[#A7A29A] sm:text-base'
          }
        >
          {description}
        </p>
      )}
    </motion.div>
  );
};
