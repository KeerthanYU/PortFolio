import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import { profileData } from '@/data/profile';
import { MagneticButton } from '@/components/ui/Button';
import { SocialLinks } from '@/components/ui/SocialLinks';
import type { DeviceCapabilities } from '@/hooks/useDeviceCapabilities';

const HeroScene = lazy(() =>
  import('@/components/three/HeroScene').then((mod) => ({ default: mod.HeroScene }))
);

interface HeroProps {
  capabilities: DeviceCapabilities;
  scrollProgress: number;
  onExploreProjects: () => void;
  onOpenResume: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  capabilities,
  scrollProgress,
  onExploreProjects,
  onOpenResume,
}) => {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (capabilities.prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % profileData.roles.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [capabilities.prefersReducedMotion]);

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#030303] pt-24 pb-10 sm:pt-28 sm:pb-12"
    >
      {/* Atmospheric soft volumetric edge glow matching the studio dark reference composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-[460px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.16),rgba(37,99,235,0.06)_52%,transparent_72%)] blur-3xl animate-ambient-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-[8%] h-[420px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.15),rgba(6,182,212,0.08)_48%,transparent_74%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-editorial-grid opacity-[0.42]"
      />

      {/* Interactive 3D Centerpiece Canvas */}
      <Suspense fallback={null}>
        <HeroScene
          isMobile={capabilities.isMobile}
          reducedMotion={capabilities.prefersReducedMotion}
          supportsWebGL={capabilities.supportsWebGL}
          scrollProgress={scrollProgress}
        />
      </Suspense>

      {/* Main Editorial Asymmetrical Composition */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Eyebrow identity telemetry */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 flex flex-wrap items-center gap-2.5 sm:mb-7"
        >
          <span className="h-px w-6 bg-cyan-400/80" />
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-300 sm:text-[11px]">
            {profileData.institution} • Samsung Innovation Campus ’26
          </p>
        </motion.div>

        {/* Reference-Inspired Staggered Editorial Headline */}
        <h1 className="font-display font-medium uppercase tracking-[-0.04em] text-[#F8FAFC]">
          <motion.span
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="block text-[clamp(2.3rem,6.3vw,5.4rem)] leading-[0.94]"
          >
            {profileData.headlineLines[0]}
          </motion.span>

          <motion.span
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-1 block text-[clamp(2.3rem,6.3vw,5.4rem)] leading-[0.94] lg:ml-[46%]"
          >
            {profileData.headlineLines[1]}
          </motion.span>

          <motion.span
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-1 block text-[clamp(2.3rem,6.3vw,5.4rem)] leading-[0.94] lg:ml-[46%]"
          >
            <span className="text-gradient-accent">{profileData.headlineLines[2]}</span>
          </motion.span>
        </h1>

        {/* Right-Column Editorial Copy, Role Switcher, Pill CTAs & Social Row */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 max-w-[490px] lg:mt-10 lg:ml-[46%]"
        >
          {/* Animated Role Switcher */}
          <div className="mb-3.5 flex h-7 items-center gap-2 font-mono text-xs text-cyan-300 sm:text-[13px]">
            <span className="text-violet-400">&gt;</span>
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={profileData.roles[roleIndex]}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="inline-block tracking-wide"
                >
                  {profileData.roles[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#CBD5E1]/90 sm:text-[15px]">
            {profileData.heroIntro}
          </p>

          {/* Compact identity strip */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-slate-400">
            <span>CGPA {profileData.cgpa}</span>
            <span aria-hidden="true" className="text-slate-600">
              •
            </span>
            <span>{profileData.currentRole}</span>
          </div>

          {/* Primary & Secondary Magnetic Pill CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <MagneticButton variant="primary" onClick={onExploreProjects}>
              <span>Explore My Work</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </MagneticButton>

            <MagneticButton variant="secondary" onClick={onOpenResume}>
              <Download size={15} />
              <span>Download Resume</span>
            </MagneticButton>
          </div>

          <SocialLinks compact className="mt-6" />
        </motion.div>
      </div>

      {/* Bottom Scroll Cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.65, duration: 0.7 }}
        className="relative z-10 mx-auto mt-8 flex w-full max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            const target = document.getElementById('about');
            target?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="group inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400 transition-colors hover:text-cyan-300"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#080B14]/80 transition-colors group-hover:border-cyan-400/50">
            <ArrowDown size={13} className="animate-bounce" />
          </span>
          <span>Scroll to explore</span>
        </a>

        <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 sm:inline">
          {profileData.location}
        </span>
      </motion.div>
    </section>
  );
};
