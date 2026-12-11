import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BriefcaseBusiness,
  Code2,
  FolderGit2,
  Github,
  House,
  Mail,
  Menu,
  Trophy,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { SocialLinks } from '@/components/ui/SocialLinks';

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'about', label: 'About', icon: UserRound },
  { id: 'experience', label: 'Experience', icon: BriefcaseBusiness },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'github', label: 'GitHub', icon: Github },
  { id: 'competitive', label: 'LeetCode', icon: Trophy },
  { id: 'contact', label: 'Contact', icon: Mail },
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

  const activeItem = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  return (
    <>
      {/* Subtle 1px champagne-gold top scroll progress track */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#A7834E] via-[#C5A46D] to-[#C66B38] transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Centered Floating Glassmorphism Navigation Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-4 sm:top-4 sm:px-6">
        <div
          className={`navbar-glass pointer-events-auto mx-auto flex max-w-[1240px] items-center justify-between gap-3 rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-5 ${
            scrolled
              ? 'border-[rgba(245,241,232,0.16)] shadow-[0_12px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(197,164,109,0.06)]'
              : ''
          }`}
        >
          {/* Left: Wordmark + Small Gold Decorative Mark */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, 'home')}
            className="group inline-flex shrink-0 items-center gap-2.5 py-1"
            aria-label="KEERTHAN.YU Home"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rotate-45 bg-[#C5A46D] transition-transform duration-300 group-hover:rotate-90"
            />
            <span className="font-display text-xs font-medium tracking-[0.14em] text-[#F5F1E8] sm:text-[13px]">
              KEERTHAN<span className="text-[#C5A46D]">.</span>YU
            </span>
          </a>

          {/* Center: Desktop & Tablet Interactive Icon Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex md:items-center">
            <ul className="flex items-center gap-0.5 lg:gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleLinkClick(e, item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      title={item.label}
                      className={`group relative inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs transition-colors duration-200 lg:px-3 ${
                        isActive
                          ? 'text-[#F5F1E8]'
                          : 'text-[#A7A29A] hover:text-[#F5F1E8]'
                      }`}
                    >
                      {/* Shared animated glass active indicator */}
                      {isActive && (
                        <motion.span
                          layoutId="floating-nav-active-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-xl border border-[rgba(197,164,109,0.28)] bg-[#F5F1E8]/[0.05] shadow-[0_2px_12px_rgba(197,164,109,0.12)]"
                        />
                      )}

                      {/* Bottom champagne-gold active hairline */}
                      {isActive && (
                        <motion.span
                          layoutId="floating-nav-active-underline"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute right-2.5 bottom-1 left-2.5 h-[1.5px] bg-[#C5A46D]"
                        />
                      )}

                      <motion.span
                        animate={{
                          scale: isActive ? 1.1 : 1,
                          y: isActive ? -1 : 0,
                        }}
                        transition={{ duration: 0.2 }}
                        className={`inline-flex transition-colors duration-200 ${
                          isActive
                            ? 'text-[#C5A46D]'
                            : 'text-[#A7A29A] group-hover:text-[#C66B38]'
                        }`}
                      >
                        <Icon size={14} strokeWidth={isActive ? 2.1 : 1.75} />
                      </motion.span>

                      {/* Show all labels on lg+, compactly reveal active label on md tablet */}
                      <span
                        className={`${
                          isActive ? 'inline font-medium text-[#F5F1E8]' : 'hidden lg:inline'
                        }`}
                      >
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Availability Indicator & Compact Contact Action */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-xl border border-[rgba(245,241,232,0.1)] bg-[#171717]/70 px-2.5 py-1.5 sm:inline-flex md:hidden xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C66B38]" />
              <span className="font-mono text-[10px] tracking-[0.06em] text-[#A7A29A]">
                Open to Work
              </span>
            </div>

            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="hidden rounded-xl border border-[rgba(197,164,109,0.3)] bg-[#C5A46D]/10 px-3 py-1.5 text-[11px] font-medium text-[#F5F1E8] transition-colors duration-200 hover:border-[#C5A46D] hover:bg-[#C66B38] xl:inline-flex"
            >
              Let&apos;s Talk
            </a>

            {/* Mobile Active Pill + Menu Button */}
            <div className="flex items-center gap-2 md:hidden">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(197,164,109,0.22)] bg-[#171717]/80 px-2.5 py-1 text-[11px] text-[#F5F1E8]">
                <activeItem.icon size={12} className="text-[#C5A46D]" />
                <span>{activeItem.label}</span>
              </span>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(245,241,232,0.16)] bg-[#171717]/80 text-[#F5F1E8] transition-colors hover:border-[#C5A46D]"
              >
                {mobileOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Glass Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808]/95 px-6 py-6 backdrop-blur-2xl md:hidden"
          >
            <div className="flex items-center justify-between border-b border-[rgba(245,241,232,0.12)] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rotate-45 bg-[#C5A46D]" />
                <span className="font-display text-sm font-medium tracking-[0.12em] text-[#F5F1E8]">
                  KEERTHAN<span className="text-[#C5A46D]">.</span>YU
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(245,241,232,0.16)] bg-[#171717] text-[#F5F1E8]"
              >
                <X size={17} />
              </button>
            </div>

            <nav aria-label="Mobile Navigation" className="my-auto overflow-y-auto py-4">
              <ul className="space-y-1.5">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  const Icon = item.icon;
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03, duration: 0.25 }}
                    >
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 transition-colors ${
                          isActive
                            ? 'border border-[rgba(197,164,109,0.35)] bg-[#171717] text-[#F5F1E8]'
                            : 'text-[#A7A29A] hover:bg-[#101010] hover:text-[#F5F1E8]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <Icon
                            size={17}
                            className={isActive ? 'text-[#C5A46D]' : 'text-[#A7A29A]'}
                          />
                          <span className="font-display text-base font-medium">
                            {item.label}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-xs ${
                            isActive ? 'text-[#C5A46D]' : 'text-[#77736C]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="space-y-3 border-t border-[rgba(245,241,232,0.12)] pt-5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#A7A29A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C66B38]" />
                <span>Open to Internships &amp; Collaborations</span>
              </div>
              <SocialLinks showLabels />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
