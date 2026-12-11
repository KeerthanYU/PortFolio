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

  return (
    <footer className="border-t border-[rgba(245,241,232,0.12)] bg-[#080808] py-16 sm:py-20">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 pb-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rotate-45 bg-[#C5A46D]" />
              <p className="font-display text-lg font-medium tracking-[0.04em] text-[#F5F1E8]">
                {profileData.name}
              </p>
            </div>
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-[#A7A29A]">
              Software Engineering Student, AI &amp; ML Developer, and Competitive Programmer at{' '}
              {profileData.institution}.
            </p>
          </div>

          <nav aria-label="Footer Shortcuts" className="lg:col-span-4">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#77736C]">
              Index
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
              {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="text-[#A7A29A] transition-colors hover:text-[#C5A46D]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col items-start justify-between gap-4 lg:col-span-3 lg:items-end">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="Back to top"
              className="editorial-link-underline text-[13px] font-medium text-[#C5A46D] transition-colors hover:text-[#F5F1E8]"
            >
              <span>Back to top</span>
              <ArrowUp size={13} />
            </button>
            <SocialLinks />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[rgba(245,241,232,0.12)] pt-6 text-xs text-[#77736C] sm:flex-row sm:items-center">
          <p>
            © {year} {profileData.name}. Designed &amp; engineered with editorial restraint.
          </p>
          <p className="font-mono text-[11px]">{profileData.location}</p>
        </div>
      </div>
    </footer>
  );
};
