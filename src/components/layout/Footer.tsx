import React from 'react';
import { ArrowUp } from 'lucide-react';
import { profileData } from '@/data/profile';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { NAV_ITEMS } from '@/components/layout/Navbar';

interface FooterProps {
  onNavigate: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const year = new Date().getFullYear();

  const handleBackToTop = () => {
    onNavigate('home');
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.09] bg-[#030303] py-14">
      {/* Subtle animated geometric horizon detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-px max-w-4xl overflow-hidden"
      >
        <div className="h-full w-1/2 animate-shimmer bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-[540px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.09),rgba(139,92,246,0.06),transparent_70%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" />
              <p className="font-display text-lg font-semibold tracking-tight text-[#F8FAFC]">
                {profileData.name}
              </p>
            </div>
            <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.18em] text-slate-400">
              Software Engineer in Progress • Bengaluru, India
            </p>
          </div>

          <nav aria-label="Footer Shortcuts" className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className="text-xs text-slate-400 transition-colors hover:text-cyan-300"
              >
                {item.id === 'competitive' ? 'Competitive' : item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <SocialLinks compact />
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/12 bg-[#080B14] px-4 text-xs font-medium text-slate-300 transition-all duration-300 hover:border-cyan-400/50 hover:text-white"
            >
              <span>Top</span>
              <ArrowUp
                size={14}
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {year} {profileData.name}. Engineered with React, TypeScript &amp; React Three Fiber.
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            {profileData.institution}
          </p>
        </div>
      </div>
    </footer>
  );
};
