import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { Navbar, NAV_ITEMS } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { Skills } from '@/components/sections/Skills';
import { Projects } from '@/components/sections/Projects';
import { GitHub } from '@/components/sections/GitHub';
import { LeetCode } from '@/components/sections/LeetCode';
import { Contact } from '@/components/sections/Contact';
import { ResumeModal } from '@/components/ui/ResumeModal';
import { BackToTop } from '@/components/ui/BackToTop';
import { PortfolioIntro } from '@/components/intro/PortfolioIntro';
import { INTRO_SESSION_KEY } from '@/components/intro/introConstants';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useDeviceCapabilities } from '@/hooks/useDeviceCapabilities';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export const App: React.FC = () => {
  const capabilities = useDeviceCapabilities();
  const { progress, scrolled, activeSection, lockActiveSection } = useScrollProgress(SECTION_IDS);
  const lenisRef = useRef<Lenis | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
    } catch {
      return true;
    }
  });
  const [introRevealingHome, setIntroRevealingHome] = useState<boolean>(() => !showIntro);

  useEffect(() => {
    if (!showIntro) {
      document.documentElement.classList.remove('intro-pending');
    }
  }, [showIntro]);

  const handleIntroTransitionStart = useCallback(() => {
    setIntroRevealingHome(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    document.documentElement.classList.remove('intro-pending');
    setIntroRevealingHome(true);
    setShowIntro(false);
  }, []);

  // Smooth scrolling with Lenis (disabled cleanly under prefers-reduced-motion)
  useEffect(() => {
    if (capabilities.prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [capabilities.prefersReducedMotion]);

  const handleNavigate = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;

      lockActiveSection(id, 900);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: id === 'home' ? 0 : -88 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [lockActiveSection]
  );

  const handleOpenResume = useCallback(() => {
    setResumeOpen(true);
  }, []);

  const deferHomeScenes = showIntro && !introRevealingHome;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080808] text-[#F5F1E8]">
        <div
          data-testid="portfolio-shell"
          aria-hidden={deferHomeScenes}
          className={
            introRevealingHome
              ? 'opacity-100 transition-opacity duration-700'
              : 'pointer-events-none invisible opacity-0'
          }
        >
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[3px] focus:bg-[#C5A46D] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-[#080808]"
          >
            Skip to main content
          </a>

          <Navbar
            scrolled={scrolled}
            activeSection={activeSection}
            scrollProgress={progress}
            onNavigate={handleNavigate}
          />

          <main id="main-content">
            <Hero
              capabilities={capabilities}
              scrollProgress={progress}
              deferScene={deferHomeScenes}
              onExploreProjects={() => handleNavigate('projects')}
              onOpenResume={handleOpenResume}
            />
            <About />
            <Experience />
            <Skills />
            <Projects />
            <GitHub />
            <LeetCode />
            <Contact capabilities={capabilities} deferScene={deferHomeScenes} />
          </main>

          <Footer onNavigate={handleNavigate} />

          <BackToTop visible={scrolled} onClick={() => handleNavigate('home')} />

          <ResumeModal
            open={resumeOpen}
            onClose={() => setResumeOpen(false)}
          />
        </div>

        {showIntro && (
          <PortfolioIntro
            capabilities={capabilities}
            onTransitionStart={handleIntroTransitionStart}
            onComplete={handleIntroComplete}
          />
        )}
      </div>
    </MotionConfig>
  );
};

export default App;
