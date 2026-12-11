import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';

interface ContactSceneProps {
  isMobile: boolean;
  reducedMotion: boolean;
  supportsWebGL: boolean;
}

const MatteGoldSphereMesh: React.FC<{ isMobile: boolean; reducedMotion: boolean }> = ({
  isMobile,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const wireGeo = useMemo(() => {
    const sphere = new THREE.IcosahedronGeometry(1.38, isMobile ? 1 : 2);
    const edges = new THREE.EdgesGeometry(sphere);
    sphere.dispose();
    return edges;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      wireGeo.dispose();
    };
  }, [wireGeo]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      groupRef.current.rotation.y += delta * 0.06;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.2 + state.pointer.y * 0.08,
        0.04
      );
      if (ringRef.current) ringRef.current.rotation.z -= delta * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.25, 28, 28]} />
        <meshStandardMaterial color="#101010" metalness={0.3} roughness={0.75} />
      </mesh>

      <lineSegments geometry={wireGeo}>
        <lineBasicMaterial color="#C5A46D" transparent opacity={0.28} />
      </lineSegments>

      <mesh ref={ringRef} rotation={[1.15, 0.4, 0]}>
        <torusGeometry args={[1.82, 0.012, 14, isMobile ? 64 : 96]} />
        <meshStandardMaterial color="#C5A46D" metalness={0.85} roughness={0.28} />
      </mesh>
    </group>
  );
};

const ContactFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center">
    <svg viewBox="0 0 220 220" fill="none" className="h-44 w-44 opacity-50">
      <circle cx="110" cy="110" r="76" stroke="#C5A46D" strokeWidth="1" strokeOpacity="0.45" />
      <ellipse
        cx="110"
        cy="110"
        rx="88"
        ry="30"
        transform="rotate(-24 110 110)"
        stroke="#C66B38"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      <circle cx="110" cy="110" r="48" fill="#111111" stroke="#F5F1E8" strokeOpacity="0.16" />
    </svg>
  </div>
);

export const ContactScene: React.FC<ContactSceneProps> = ({
  isMobile,
  reducedMotion,
  supportsWebGL,
}) => {
  if (!supportsWebGL) {
    return <ContactFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<ContactFallback />}>
      <div aria-hidden="true" className="h-full w-full">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 5.2], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.45} color="#F5F1E8" />
          <directionalLight position={[4, 4, 4]} intensity={1.5} color="#F5F1E8" />
          <directionalLight position={[-4, -2, 3]} intensity={0.9} color="#C5A46D" />
          <Suspense fallback={null}>
            <MatteGoldSphereMesh isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
