import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  supportsWebGL: boolean;
}

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [capabilities, setCapabilities] = useState<DeviceCapabilities>(() => ({
    isMobile: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
    prefersReducedMotion:
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false,
    supportsWebGL: typeof window !== 'undefined' ? checkWebGLSupport() : true,
  }));

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setCapabilities((prev) => ({
        ...prev,
        isMobile: window.innerWidth < 768,
        prefersReducedMotion: motionQuery.matches,
      }));
    };

    update();
    window.addEventListener('resize', update, { passive: true });
    motionQuery.addEventListener('change', update);

    return () => {
      window.removeEventListener('resize', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return capabilities;
}
