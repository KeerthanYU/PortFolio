import React, { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, FileText } from 'lucide-react';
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
  deferScene?: boolean;
  onExploreProjects: () => void;
  onOpenResume: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  capabilities,
  scrollProgress,
  deferScene = false,
  onExploreProjects,
  onOpenResume,
}) => {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#080808] pt-28 pb-12 sm:pt-32 sm:pb-14"
    >
      {/* Subtle warm gold radial ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_48%_at_76%_28%,rgba(197,164,109,0.075),transparent_72%)]"
      />

      {/* Restrained Architectural 3D Black & Champagne-Gold Sculpture */}
      {!deferScene && (
        <Suspense fallback={null}>
          <HeroScene
            isMobile={capabilities.isMobile}
            reducedMotion={capabilities.prefersReducedMotion}
            supportsWebGL={capabilities.supportsWebGL}
            scrollProgress={scrollProgress}
          />
        </Suspense>
      )}

      {/* Main Swiss Editorial Container (1240px) */}
      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-6 sm:px-8 lg:px-12">
        {/* Top Metadata Ledger */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-2 border-b border-[rgba(245,241,232,0.12)] pb-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-[#C5A46D]" />
            <span className="font-mono text-xs text-[#C5A46D]">{profileData.name}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#A7A29A]">
            <span>{profileData.currentRole}</span>
            <span aria-hidden="true" className="text-[#77736C]">
              /
            </span>
            <span>{profileData.institution}</span>
          </div>
        </motion.div>

        {/* Primary Editorial Composition */}
        <div className="my-auto grid grid-cols-1 gap-8 py-14 sm:py-20 lg:grid-cols-12 lg:items-end lg:py-24">
          <div className="lg:col-span-9">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mb-6 font-mono text-xs tracking-[0.06em] text-[#A7A29A]"
            >
              {profileData.designation}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[2.75rem] font-normal leading-[1.01] tracking-[-0.035em] text-[#F5F1E8] sm:text-[3.75rem] md:text-[4.5rem] lg:text-[5rem] xl:text-[5.5rem]"
            >
              Building{' '}
              <span className="font-serif italic font-normal text-[#C5A46D]">
                Intelligent
              </span>{' '}
              Systems.
              <span className="mt-2 block">
                Engineering{' '}
                <span className="font-serif italic font-normal text-[#F5F1E8]">
                  Better
                </span>{' '}
                Solutions.
              </span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="mt-8 max-w-xl border-l border-[#C5A46D]/60 pl-5"
            >
              <p className="text-[15px] leading-[1.7] text-[#A7A29A] sm:text-[17px]">
                {profileData.heroIntro}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <MagneticButton variant="primary" onClick={onExploreProjects}>
                <span>Explore Projects</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </MagneticButton>

              <MagneticButton variant="secondary" onClick={onOpenResume}>
                <FileText size={14} />
                <span>View Resume</span>
              </MagneticButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8"
            >
              <SocialLinks />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Minimal Bottom Scroll Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between border-t border-[rgba(245,241,232,0.12)] pt-5">
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="editorial-link-underline text-[13px] text-[#A7A29A] transition-colors hover:text-[#F5F1E8]"
          >
            <ArrowDown size={13} className="text-[#C5A46D]" />
            <span>Scroll to selected profile &amp; work</span>
          </a>

          <span className="font-mono text-[11px] text-[#77736C]">
            CGPA {profileData.cgpa} · {profileData.location}
          </span>
        </div>
      </div>
    </section>
  );
};
