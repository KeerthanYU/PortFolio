import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GeometricCore } from '@/components/three/GeometricCore';
import { ParticleField } from '@/components/three/ParticleField';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';

interface HeroSceneProps {
  isMobile: boolean;
  reducedMotion: boolean;
  supportsWebGL: boolean;
  scrollProgress: number;
}

const CameraRig: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const target = useRef(new THREE.Vector3(0, 0, 7.6));

  useFrame((state) => {
    if (reducedMotion) return;
    target.current.set(state.pointer.x * 0.32, state.pointer.y * 0.2, 7.6);
    state.camera.position.lerp(target.current, 0.04);
    state.camera.lookAt(0, -0.15, 0);
  });

  return null;
};

const StaticHeroFallback: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <svg
      viewBox="0 0 1440 900"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full opacity-85"
    >
      <defs>
        <linearGradient id="waveGrad" x1="0" y1="650" x2="1440" y2="520" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#080B14" />
          <stop offset="28%" stopColor="#06B6D4" stopOpacity="0.6" />
          <stop offset="56%" stopColor="#2563EB" stopOpacity="0.65" />
          <stop offset="82%" stopColor="#8B5CF6" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#080B14" />
        </linearGradient>
      </defs>
      <path
        d="M-120 820 C 180 420, 420 560, 620 710 C 820 860, 1080 690, 1540 530"
        stroke="url(#waveGrad)"
        strokeWidth="94"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M-120 820 C 180 420, 420 560, 620 710 C 820 860, 1080 690, 1540 530"
        stroke="#E2E8F0"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.28"
      />
      <circle cx="1140" cy="240" r="110" stroke="#06B6D4" strokeOpacity="0.22" strokeWidth="1" />
      <circle cx="1140" cy="240" r="150" stroke="#8B5CF6" strokeOpacity="0.16" strokeWidth="1" />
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
    return <StaticHeroFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticHeroFallback />}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 7.6], fov: 42, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[-4, 5, 6]} intensity={1.3} color="#38BDF8" />
          <directionalLight position={[5, -2, 4]} intensity={1.0} color="#8B5CF6" />

          <Suspense fallback={null}>
            <CameraRig reducedMotion={reducedMotion} />
            <ParticleField
              count={isMobile ? 95 : 220}
              reducedMotion={reducedMotion}
            />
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
