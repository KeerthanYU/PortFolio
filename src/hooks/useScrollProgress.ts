import { useCallback, useEffect, useRef, useState } from 'react';

export interface ScrollProgressState {
  progress: number;
  scrolled: boolean;
  activeSection: string;
  lockActiveSection: (sectionId: string, durationMs?: number) => void;
}

export function useScrollProgress(sectionIds: readonly string[]): ScrollProgressState {
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(sectionIds[0] ?? 'home');

  const lockedSectionRef = useRef<string | null>(null);
  const lockTimeoutRef = useRef<number | null>(null);

  const lockActiveSection = useCallback((sectionId: string, durationMs = 850) => {
    lockedSectionRef.current = sectionId;
    setActiveSection(sectionId);

    if (lockTimeoutRef.current !== null) {
      window.clearTimeout(lockTimeoutRef.current);
    }
    lockTimeoutRef.current = window.setTimeout(() => {
      lockedSectionRef.current = null;
      lockTimeoutRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      setProgress(nextProgress);
      setScrolled(scrollY > 36);

      if (lockedSectionRef.current) return;

      if (scrollY < 80 && sectionIds.includes('home')) {
        setActiveSection('home');
      } else if (
        docHeight > 0 &&
        scrollY >= docHeight - 24 &&
        sectionIds.length > 0
      ) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sectionIds]);

  useEffect(() => {
    if (sectionIds.length === 0) return;

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }

        if (lockedSectionRef.current) return;

        let bestId: string | null = null;
        let bestRatio = 0;
        for (const id of sectionIds) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId && bestRatio > 0) {
          setActiveSection(bestId);
        }
      },
      {
        rootMargin: '-22% 0px -52% 0px',
        threshold: [0.05, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      if (lockTimeoutRef.current !== null) {
        window.clearTimeout(lockTimeoutRef.current);
      }
    };
  }, [sectionIds]);

  return { progress, scrolled, activeSection, lockActiveSection };
}
