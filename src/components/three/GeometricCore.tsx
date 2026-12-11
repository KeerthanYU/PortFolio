import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GeometricCoreProps {
  isMobile?: boolean;
  reducedMotion?: boolean;
  scrollProgress?: number;
}

export const GeometricCore: React.FC<GeometricCoreProps> = ({
  isMobile = false,
  reducedMotion = false,
  scrollProgress = 0,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const wireGeo = useMemo(() => {
    const base = new THREE.OctahedronGeometry(1.12, 1);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    return edges;
  }, []);

  useEffect(() => {
    return () => {
      wireGeo.dispose();
    };
  }, [wireGeo]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const pointerX = reducedMotion ? 0 : state.pointer.x;
    const pointerY = reducedMotion ? 0 : state.pointer.y;

    // Restrained pointer lean & subtle scroll response — no aggressive spinning
    const targetRotX = 0.24 + pointerY * 0.08 + scrollProgress * 0.14;
    const targetRotY = -0.35 + pointerX * 0.1 - scrollProgress * 0.18;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.04
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      0.04
    );

    if (!reducedMotion) {
      if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.045;
      if (midRingRef.current) midRingRef.current.rotation.x -= delta * 0.035;
      if (innerRingRef.current) innerRingRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group
      ref={groupRef}
      position={isMobile ? [0, 0.25, -1.2] : [1.85, -0.05, 0]}
      scale={isMobile ? 0.72 : 1.0}
    >
      {/* Matte Black Basalt Architectural Core */}
      <mesh>
        <octahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial
          color="#101010"
          metalness={0.35}
          roughness={0.68}
        />
      </mesh>

      {/* Delicate Warm-Ivory Geometric Edge Lattice */}
      <lineSegments geometry={wireGeo}>
        <lineBasicMaterial color="#F5F1E8" transparent opacity={0.14} />
      </lineSegments>

      {/* Three Precision Brushed Champagne-Gold & Deep-Gold Orbital Rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI * 0.36, 0.28, 0]}>
        <torusGeometry args={[1.95, 0.014, 16, isMobile ? 72 : 120]} />
        <meshStandardMaterial
          color="#C5A46D"
          metalness={0.88}
          roughness={0.26}
        />
      </mesh>

      <mesh ref={midRingRef} rotation={[-Math.PI * 0.28, -0.45, 0.42]}>
        <torusGeometry args={[1.62, 0.012, 16, isMobile ? 72 : 120]} />
        <meshStandardMaterial
          color="#A7834E"
          metalness={0.85}
          roughness={0.32}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[Math.PI * 0.14, 0.72, -0.25]}>
        <torusGeometry args={[1.34, 0.009, 14, isMobile ? 64 : 100]} />
        <meshStandardMaterial
          color="#C66B38"
          metalness={0.78}
          roughness={0.36}
          transparent
          opacity={0.72}
        />
      </mesh>

      {/* Subtle Matte Gold Meridian Accent Node */}
      <mesh position={[1.95, 0, 0]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial color="#C5A46D" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
};
