import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { GeometricCore } from '@/components/three/GeometricCore';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';

interface HeroSceneProps {
  isMobile: boolean;
  reducedMotion: boolean;
  supportsWebGL: boolean;
  scrollProgress: number;
}

const StaticEditorialFallback: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden pr-6 lg:pr-16"
  >
    <svg
      viewBox="0 0 420 420"
      fill="none"
      className="h-[320px] w-[320px] opacity-40 sm:h-[420px] sm:w-[420px]"
    >
      <circle cx="210" cy="210" r="165" stroke="#C5A46D" strokeWidth="1" strokeOpacity="0.45" />
      <ellipse
        cx="210"
        cy="210"
        rx="165"
        ry="62"
        transform="rotate(-24 210 210)"
        stroke="#C5A46D"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <ellipse
        cx="210"
        cy="210"
        rx="142"
        ry="54"
        transform="rotate(34 210 210)"
        stroke="#A7834E"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <polygon
        points="210,126 278,210 210,294 142,210"
        fill="#111111"
        stroke="#F5F1E8"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
    </svg>
  </div>
);

export const HeroScene: React.FC<HeroSceneProps> = ({
  isMobile,
  reducedMotion,
  supportsWebGL,
  scrollProgress,
}) => {
  if (!supportsWebGL) {
    return <StaticEditorialFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticEditorialFallback />}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-90">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 6.8], fov: 38, near: 0.1, far: 30 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          {/* Warm architectural key & rim studio lighting */}
          <ambientLight intensity={0.45} color="#F5F1E8" />
          <directionalLight position={[4.5, 5, 5]} intensity={1.8} color="#F5F1E8" />
          <directionalLight position={[-5, 2, 3]} intensity={1.1} color="#C5A46D" />
          <pointLight position={[2, -3.5, 4]} intensity={0.9} color="#C66B38" />

          <Suspense fallback={null}>
            <GeometricCore
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              scrollProgress={scrollProgress}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
