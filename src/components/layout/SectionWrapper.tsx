import React from 'react';

interface SectionWrapperProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  surface?: 'primary' | 'secondary';
}

export const SectionWrapper: React.FC<SectionWrapperProps> = ({
  id,
  children,
  className = '',
  surface = 'primary',
}) => {
  const bgClass = surface === 'secondary' ? 'bg-[#111111]' : 'bg-[#080808]';

  return (
    <section
      id={id}
      className={`relative border-t border-[rgba(245,241,232,0.12)] py-20 sm:py-24 lg:py-28 ${bgClass} ${className}`}
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        {children}
      </div>
    </section>
  );
};
