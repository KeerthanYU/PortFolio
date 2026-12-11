import React from 'react';

interface SectionWrapperProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  withTopDivider?: boolean;
}

export const SectionWrapper: React.FC<SectionWrapperProps> = ({
  id,
  children,
  className = '',
  withTopDivider = true,
}) => {
  return (
    <section
      id={id}
      className={`relative overflow-hidden py-24 sm:py-28 lg:py-32 ${className}`}
    >
      {withTopDivider && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
        />
      )}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
        {children}
      </div>
    </section>
  );
};
