import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { profileData } from '@/data/profile';
import { SocialLinks } from '@/components/ui/SocialLinks';

export interface NavItem {
  id: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'github', label: 'GitHub' },
  { id: 'competitive', label: 'Competitive' },
  { id: 'contact', label: 'Contact' },
];

interface NavbarProps {
  scrolled: boolean;
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  scrolled,
  activeSection,
  scrollProgress,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Subtle 1px champagne gold reading progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px bg-transparent"
      >
        <div
          className="h-full origin-left bg-[#C5A46D] transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[rgba(245,241,232,0.12)] bg-[#080808]/92 py-3.5 backdrop-blur-md'
            : 'border-b border-transparent bg-[#080808]/60 py-5 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Left: Minimal Geometric Mark + Name + Restrained Status */}
          <div className="flex items-center gap-4">
            <a
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="group inline-flex items-center gap-2.5"
              aria-label="Keerthan Y.U. Home"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-[#F5F1E8]"
              >
                <path
                  d="M4 5V19M4 12L11 5M7.5 8.5L12.5 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
                <path
                  d="M14.5 5L18 12L21.5 5M18 12V19"
                  stroke="#C5A46D"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
              <span className="font-display text-sm font-medium tracking-[-0.01em] text-[#F5F1E8]">
                {profileData.name}
              </span>
            </a>

            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-[rgba(245,241,232,0.14)] md:inline-block"
            />

            <span className="hidden items-center gap-2 font-mono text-[11px] text-[#B8B3AA] md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C66B38]" />
              {profileData.availabilityBadge}
            </span>
          </div>

          {/* Desktop Editorial Text Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:block">
            <ul className="flex items-center gap-6">
              {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleLinkClick(e, item.id)}
                      className={`relative py-1 text-[13px] transition-colors duration-200 ${
                        isActive
                          ? 'font-medium text-[#C5A46D]'
                          : 'text-[#B8B3AA] hover:text-[#F5F1E8]'
                      }`}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="editorial-nav-indicator"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C5A46D]"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[rgba(245,241,232,0.18)] text-[#F5F1E8] transition-colors hover:border-[#C5A46D] lg:hidden"
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </header>

      {/* Mobile Full-Height Editorial Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808] px-6 py-6 lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-[rgba(245,241,232,0.12)] pb-4">
              <span className="font-display text-sm font-medium text-[#F5F1E8]">
                {profileData.name}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[rgba(245,241,232,0.18)] text-[#F5F1E8]"
              >
                <X size={17} />
              </button>
            </div>

            <nav aria-label="Mobile Navigation" className="my-auto py-6">
              <ul className="divide-y divide-[rgba(245,241,232,0.1)] border-y border-[rgba(245,241,232,0.1)]">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`flex items-center justify-between py-3.5 text-lg font-medium transition-colors ${
                          isActive ? 'text-[#C5A46D]' : 'text-[#F5F1E8] hover:text-[#C5A46D]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-xs text-[#77736C]">0{idx + 1}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="space-y-3 border-t border-[rgba(245,241,232,0.12)] pt-5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#B8B3AA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C66B38]" />
                <span>{profileData.availabilityBadge}</span>
              </div>
              <SocialLinks showLabels />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
