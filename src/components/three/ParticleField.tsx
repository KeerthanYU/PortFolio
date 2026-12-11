import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleFieldProps {
  count?: number;
  reducedMotion?: boolean;
}

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aColorMix;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.14;
    pos.x += cos(uTime * 0.28 + aPhase * 1.3) * 0.10;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(-mvPosition.z, 1.0));

    float depthFade = smoothstep(-14.0, -2.0, mvPosition.z);
    vAlpha = 0.25 + 0.55 * depthFade * (0.65 + 0.35 * sin(uTime * 0.8 + aPhase));
    vColorMix = aColorMix;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 cyan = vec3(0.024, 0.714, 0.831);
    vec3 violet = vec3(0.545, 0.361, 0.965);
    vec3 ice = vec3(0.88, 0.95, 1.0);

    vec3 base = mix(cyan, violet, smoothstep(0.0, 0.75, vColorMix));
    vec3 color = mix(base, ice, smoothstep(0.75, 1.0, vColorMix));

    gl_FragColor = vec4(color, glow * vAlpha * 0.75);
  }
`;

export const ParticleField: React.FC<ParticleFieldProps> = ({
  count = 220,
  reducedMotion = false,
}) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colorMix = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution so layout stays crisp without jitter
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const seed3 = Math.sin(i * 39.346) * 43758.5453;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      positions[i * 3] = (r1 - 0.5) * 16.0;
      positions[i * 3 + 1] = (r2 - 0.5) * 9.5;
      positions[i * 3 + 2] = -1.5 - r3 * 8.5;

      sizes[i] = 1.2 + ((i * 7) % 10) * 0.22;
      phases[i] = r1 * Math.PI * 2.0;
      colorMix[i] = r2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (materialRef.current && !reducedMotion) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
