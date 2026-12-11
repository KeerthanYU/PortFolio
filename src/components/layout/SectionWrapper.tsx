import React from 'react';

export type SectionAtmosphere =
  | 'black'
  | 'charcoal'
  | 'graphite'
  | 'warm-dark';

interface SectionWrapperProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  atmosphere?: SectionAtmosphere;
}

const atmosphereStyles: Record<SectionAtmosphere, string> = {
  black: 'bg-[#080808]',
  charcoal: 'bg-[#101010]',
  graphite: 'bg-gradient-to-b from-[#131313] to-[#0E0E0E]',
  'warm-dark': 'bg-[#101010]',
};

export const SectionWrapper: React.FC<SectionWrapperProps> = ({
  id,
  children,
  className = '',
  atmosphere = 'black',
}) => {
  return (
    <section
      id={id}
      className={`relative overflow-hidden border-t border-[rgba(245,241,232,0.12)] py-20 sm:py-24 lg:py-[112px] ${atmosphereStyles[atmosphere]} ${className}`}
    >
      {atmosphere === 'charcoal' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_12%_18%,rgba(245,241,232,0.03),transparent_70%)]"
        />
      )}
      {atmosphere === 'graphite' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_85%_15%,rgba(197,164,109,0.04),transparent_70%)]"
        />
      )}
      {atmosphere === 'warm-dark' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_18%_75%,rgba(197,164,109,0.055),transparent_72%)]"
        />
      )}

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-6 sm:px-8 lg:px-12">
        {children}
      </div>
    </section>
  );
};
