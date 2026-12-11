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
  { id: 'competitive', label: 'Competitive Programming' },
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
      {/* Top 2px luminous scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#06B6D4] via-[#2563EB] to-[#8B5CF6] transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/[0.09] bg-[#030303]/85 py-3 backdrop-blur-xl shadow-[0_12px_40px_-16px_rgba(0,0,0,0.85)]'
            : 'border-b border-transparent bg-transparent py-5 sm:py-6'
        }`}
      >
        <div className="mx-auto flex max-w-[1360px] items-start justify-between px-5 sm:px-8 lg:px-12">
          {/* Left: Custom Monogram Mark + Wordmark + Availability Indicator */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="group inline-flex items-center gap-2.5 focus-visible:rounded-md"
              aria-label="Keerthan Y.U. Home"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-white transition-transform duration-300 group-hover:scale-105"
              >
                <path
                  d="M4 5V19M4 12L11 5M7.5 8.5L12.5 19"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14.5 5L18 12L21.5 5M18 12V19"
                  stroke="#06B6D4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-display text-sm font-semibold tracking-[0.14em] text-[#F8FAFC] sm:text-[15px]">
                {profileData.fullNameUppercase}
              </span>
            </a>

            <div className="hidden items-center gap-2 rounded-full border border-white/[0.09] bg-[#080B14]/80 px-2.5 py-1 backdrop-blur-md md:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-300">
                {profileData.availabilityBadge}
              </span>
            </div>
          </div>

          {/* Desktop Navigation: Stacked right-aligned micro-menu at top (reference design), sleek single-row bar on scroll */}
          <nav aria-label="Primary Navigation" className="hidden lg:block">
            {!scrolled ? (
              <ul className="flex flex-col items-end gap-1.5">
                {NAV_ITEMS.filter((item) => item.id !== 'home').map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] transition-colors duration-200 ${
                          isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-[#F8FAFC]'
                        }`}
                      >
                        <span
                          className={`h-px transition-all duration-300 ${
                            isActive
                              ? 'w-4 bg-cyan-400'
                              : 'w-0 bg-cyan-400/70 group-hover:w-3'
                          }`}
                        />
                        {item.id === 'competitive' ? 'COMPETITIVE' : item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="flex items-center gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  const shortLabel =
                    item.id === 'competitive' ? 'LeetCode' : item.label;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`relative rounded-full px-3 py-1.5 text-xs font-medium tracking-tight transition-colors duration-200 ${
                          isActive
                            ? 'text-[#F8FAFC]'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="navbar-active-pill"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 -z-10 rounded-full border border-cyan-400/30 bg-white/[0.06]"
                          />
                        )}
                        {shortLabel}
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080B14]/85 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#030303]/96 px-6 py-6 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold tracking-[0.14em] text-[#F8FAFC]">
                {profileData.fullNameUppercase}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="my-auto flex flex-col gap-2 py-8">
              <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-200">
                  {profileData.availabilityBadge}
                </span>
              </div>

              <nav aria-label="Mobile Navigation">
                <ul className="flex flex-col gap-1.5">
                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = activeSection === item.id;
                    return (
                      <motion.li
                        key={item.id}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 * idx, duration: 0.3 }}
                      >
                        <a
                          href={`#${item.id}`}
                          onClick={(e) => handleLinkClick(e, item.id)}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-lg font-medium transition-colors ${
                            isActive
                              ? 'border border-cyan-400/30 bg-cyan-500/10 text-white'
                              : 'text-slate-300 hover:bg-white/[0.04] hover:text-white'
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className="font-mono text-xs text-slate-500">
                            0{idx + 1}
                          </span>
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
              <SocialLinks showLabels />
              <p className="font-mono text-[11px] text-slate-500">
                {profileData.location} • {profileData.email}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
