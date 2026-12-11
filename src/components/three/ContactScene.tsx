import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';

interface ContactSceneProps {
  isMobile: boolean;
  reducedMotion: boolean;
  supportsWebGL: boolean;
}

const OrbitalGlobeMesh: React.FC<{ isMobile: boolean; reducedMotion: boolean }> = ({
  isMobile,
  reducedMotion,
}) => {
  const globeRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  const nodes = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const total = isMobile ? 28 : 44;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius * 1.48, y * 1.48, Math.sin(theta) * radius * 1.48));
    }
    return pts;
  }, [isMobile]);

  const wireframeGeo = useMemo(() => {
    const sphere = new THREE.IcosahedronGeometry(1.42, isMobile ? 1 : 2);
    const wire = new THREE.WireframeGeometry(sphere);
    sphere.dispose();
    return wire;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      wireframeGeo.dispose();
    };
  }, [wireframeGeo]);

  useFrame((state, delta) => {
    if (!globeRef.current) return;
    if (!reducedMotion) {
      globeRef.current.rotation.y += delta * 0.18;
      globeRef.current.rotation.x = THREE.MathUtils.lerp(
        globeRef.current.rotation.x,
        state.pointer.y * 0.18,
        0.05
      );
      if (ringARef.current) ringARef.current.rotation.z += delta * 0.24;
      if (ringBRef.current) ringBRef.current.rotation.x -= delta * 0.16;
    }
  });

  return (
    <group ref={globeRef}>
      <mesh>
        <sphereGeometry args={[1.28, 32, 32]} />
        <meshPhysicalMaterial
          color="#060B18"
          emissive="#0B1933"
          emissiveIntensity={0.45}
          roughness={0.22}
          metalness={0.6}
          transparent
          opacity={0.78}
        />
      </mesh>

      <lineSegments geometry={wireframeGeo}>
        <lineBasicMaterial color="#06B6D4" transparent opacity={0.28} />
      </lineSegments>

      {nodes.map((pt, idx) => (
        <mesh key={idx} position={[pt.x, pt.y, pt.z]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color={idx % 3 === 0 ? '#8B5CF6' : '#06B6D4'} />
        </mesh>
      ))}

      <mesh ref={ringARef} rotation={[1.15, 0.35, 0]}>
        <torusGeometry args={[1.9, 0.015, 12, isMobile ? 64 : 96]} />
        <meshStandardMaterial
          color="#06B6D4"
          emissive="#06B6D4"
          emissiveIntensity={0.55}
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.62}
        />
      </mesh>

      <mesh ref={ringBRef} rotation={[-0.9, -0.5, 0.4]}>
        <torusGeometry args={[2.16, 0.012, 12, isMobile ? 64 : 96]} />
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={0.45}
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.42}
        />
      </mesh>
    </group>
  );
};

const ContactFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center">
    <div className="relative h-56 w-56 rounded-full border border-cyan-400/25 bg-[radial-gradient(circle_at_35%_35%,rgba(6,182,212,0.22),rgba(139,92,246,0.14)_55%,transparent_75%)]">
      <div className="absolute inset-4 rounded-full border border-violet-400/25" />
      <div className="absolute inset-10 rounded-full border border-white/10" />
    </div>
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
          camera={{ position: [0, 0, 5.4], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.5} />
          <pointLight position={[4, 4, 4]} intensity={1.4} color="#06B6D4" />
          <pointLight position={[-4, -3, 3]} intensity={1.1} color="#8B5CF6" />
          <Suspense fallback={null}>
            <OrbitalGlobeMesh isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
