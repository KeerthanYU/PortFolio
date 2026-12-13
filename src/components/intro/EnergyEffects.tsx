import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';

interface EnergyEffectsProps {
  timelineRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  onStatusChange?: (status: string) => void;
}

const dustVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.42 + aPhase) * 0.11;
    p.x += cos(uTime * 0.32 + aPhase * 1.4) * 0.09;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * uPixelRatio * (14.0 / max(-mvPos.z, 1.0));
    vAlpha = clamp(0.18 + 0.28 * sin(uTime * 0.85 + aPhase), 0.05, 0.44);
  }
`;

const dustFragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.4);
    gl_FragColor = vec4(0.90, 0.79, 0.54, soft * vAlpha);
  }
`;

const emberVertexShader = /* glsl */ `
  attribute vec3 aVelocity;
  attribute float aSeed;
  uniform float uBurstProgress;
  uniform float uDissolveProgress;
  uniform float uConvergeProgress;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vec3 pos = position;

    if (uBurstProgress > 0.0 && uDissolveProgress <= 0.0) {
      pos += aVelocity * uBurstProgress * 4.0;
      pos.y -= 0.32 * uBurstProgress * uBurstProgress;
    }

    if (uConvergeProgress > 0.0 && uDissolveProgress <= 0.0) {
      pos = mix(pos, vec3(0.0, 0.55, 0.0), uConvergeProgress * 0.65);
    }

    if (uDissolveProgress > 0.0) {
      float angle = aSeed * 6.2831853;
      vec3 ringOrigin = vec3(cos(angle) * 1.72, 0.55 + sin(angle) * 1.72, 0.0);
      vec3 outward = normalize(vec3(cos(angle), sin(angle) * 0.85, (aSeed - 0.5) * 1.25));
      pos = ringOrigin + outward * (uDissolveProgress * (2.6 + fract(aSeed * 7.13) * 3.4));
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (2.2 + fract(aSeed * 13.7) * 2.6) * uPixelRatio * (13.0 / max(-mvPos.z, 1.0));

    float burstAlpha = uBurstProgress > 0.0 ? (1.0 - smoothstep(0.35, 1.0, uBurstProgress)) : 0.0;
    float dissolveAlpha = uDissolveProgress > 0.0 ? (1.0 - smoothstep(0.22, 1.0, uDissolveProgress)) : 0.0;

    vAlpha = max(burstAlpha, dissolveAlpha);
    vColorMix = fract(aSeed * 17.3);
  }
`;

const emberFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    if (vAlpha <= 0.01) discard;
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = pow(1.0 - d * 2.0, 2.0);
    vec3 champagne = vec3(0.90, 0.79, 0.54);
    vec3 ivory = vec3(0.98, 0.95, 0.88);
    vec3 bronze = vec3(0.78, 0.42, 0.22);
    vec3 col = mix(champagne, ivory, smoothstep(0.25, 0.65, vColorMix));
    col = mix(col, bronze, step(0.84, vColorMix));
    gl_FragColor = vec4(col, core * vAlpha);
  }
`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const StudioSceneContent: React.FC<{
  timelineRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}> = ({ timelineRef, isMobile, reducedMotion }) => {
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const floorPoolRef = useRef<THREE.Mesh>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const floorShockwaveRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const reflectedRingRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const goldRimLeftRef = useRef<THREE.SpotLight>(null);
  const goldRimRightRef = useRef<THREE.SpotLight>(null);

  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const emberMatRef = useRef<THREE.ShaderMaterial>(null);

  const dustCount = isMobile ? 34 : 80;
  const emberCount = isMobile ? 70 : 155;

  const dustGeo = useMemo(() => {
    const pos = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    const phases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const s1 = Math.sin(i * 19.31) * 43758.54;
      const s2 = Math.sin(i * 73.17) * 43758.54;
      const s3 = Math.sin(i * 41.89) * 43758.54;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = (r1 - 0.5) * 14.0;
      pos[i * 3 + 1] = -0.7 + r2 * 5.2;
      pos[i * 3 + 2] = -4.5 + r3 * 7.0;
      sizes[i] = 1.0 + r1 * 1.4;
      phases[i] = r2 * Math.PI * 2;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return g;
  }, [dustCount]);

  const emberGeo = useMemo(() => {
    const pos = new Float32Array(emberCount * 3);
    const vel = new Float32Array(emberCount * 3);
    const seed = new Float32Array(emberCount);

    for (let i = 0; i < emberCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 53.17) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = (r1 - 0.5) * 0.24;
      pos[i * 3 + 1] = 0.55 + (r2 - 0.5) * 0.24;
      pos[i * 3 + 2] = (r3 - 0.5) * 0.24;

      const angle = r1 * Math.PI * 2;
      const speed = 0.62 + r2 * 1.3;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = (r3 - 0.35) * speed;
      vel[i * 3 + 2] = (r2 - 0.5) * 0.85;

      seed[i] = r1;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aVelocity', new THREE.BufferAttribute(vel, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [emberCount]);

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
    }),
    []
  );

  const emberUniforms = useMemo(
    () => ({
      uBurstProgress: { value: 0 },
      uDissolveProgress: { value: 0 },
      uConvergeProgress: { value: 0 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      dustGeo.dispose();
      emberGeo.dispose();
    };
  }, [dustGeo, emberGeo]);

  useFrame((state) => {
    const t = timelineRef.current;

    if (dustMatRef.current) {
      dustMatRef.current.uniforms.uTime.value = reducedMotion ? 0.5 : t;
    }

    // Scene 1: Warm volumetric gold studio reveal
    const studioFade = smoothstep(0.15, 1.3, t);
    const goldBeamIntensity = studioFade * (1 - smoothstep(6.7, 7.6, t)) * 18;
    if (goldRimLeftRef.current) goldRimLeftRef.current.intensity = goldBeamIntensity;
    if (goldRimRightRef.current) goldRimRightRef.current.intensity = goldBeamIntensity * 0.85;

    // Smooth cinematic camera push-in (stationary under reducedMotion)
    let camZ = reducedMotion ? 8.8 : 10.2 - smoothstep(0.0, 5.0, t) * 2.0;
    if (!reducedMotion && t >= 6.6) {
      camZ -= smoothstep(6.6, 7.6, t) * 4.2;
    }

    state.camera.position.set(0, 0.55, camZ);
    state.camera.lookAt(0, 0.45, 0);

    // Scene 2: Golden Ignition Core
    const igniteCharge = smoothstep(1.35, 1.98, t);
    const igniteFade = 1 - smoothstep(2.3, 3.05, t);
    const corePulse = igniteCharge * igniteFade;

    if (coreMeshRef.current) {
      const scale = 0.06 + igniteCharge * 0.36 + (t > 1.95 && t < 2.25 ? 0.3 : 0);
      coreMeshRef.current.scale.setScalar(scale * Math.max(0.001, igniteFade));
      coreMeshRef.current.visible = t >= 1.3 && t <= 3.1;
    }

    let heartbeatGlow = 0;
    if (t >= 2.85 && t <= 7.45) {
      const pulseA = Math.exp(-Math.pow((t - 3.22) / 0.14, 2));
      const pulseB = Math.exp(-Math.pow((t - 3.72) / 0.14, 2));
      const pulseC = Math.exp(-Math.pow((t - 4.78) / 0.22, 2));
      const pulseD = Math.exp(-Math.pow((t - 6.62) / 0.2, 2));
      heartbeatGlow = 1.2 + (pulseA + pulseB + pulseC * 1.45 + pulseD * 1.65) * 2.0;
      if (t >= 5.0 && t < 6.45) heartbeatGlow *= 0.52;
      heartbeatGlow *= 1 - smoothstep(6.8, 7.5, t);
    }

    const activeGoldEnergy = Math.max(corePulse, heartbeatGlow * 0.32);

    if (coreLightRef.current) {
      coreLightRef.current.intensity = Math.max(corePulse * 24, heartbeatGlow * 10);
    }

    // Floor warm golden radial reflection pool
    if (floorPoolRef.current) {
      floorPoolRef.current.visible = activeGoldEnergy > 0.02;
      const mat = floorPoolRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(0.32, activeGoldEnergy * 0.34);
      floorPoolRef.current.scale.setScalar(1.25 + activeGoldEnergy * 0.85);
    }

    // Controlled golden shockwaves
    if (shockwaveRef.current && floorShockwaveRef.current) {
      const wave1 = t >= 1.96 && t <= 2.95 ? (t - 1.96) / 0.99 : -1;
      const wave2 = t >= 6.6 && t <= 7.45 ? (t - 6.6) / 0.85 : -1;
      const activeWave = wave2 >= 0 ? wave2 : wave1;

      if (activeWave >= 0) {
        shockwaveRef.current.visible = true;
        floorShockwaveRef.current.visible = true;
        const s = 0.25 + activeWave * 5.2;
        shockwaveRef.current.scale.setScalar(s);
        floorShockwaveRef.current.scale.setScalar(s);
        (shockwaveRef.current.material as THREE.MeshBasicMaterial).opacity =
          (1 - activeWave) * 0.72;
        (floorShockwaveRef.current.material as THREE.MeshBasicMaterial).opacity =
          (1 - activeWave) * 0.42;
      } else {
        shockwaveRef.current.visible = false;
        floorShockwaveRef.current.visible = false;
      }
    }

    // Dual Metallic Champagne-Gold Circular Rings & Floor Reflection Sheen
    if (ringRef.current && outerRingRef.current && reflectedRingRef.current) {
      const ringIn = smoothstep(3.9, 4.78, t);
      const ringOut = 1 - smoothstep(6.75, 7.45, t);
      const visAlpha = ringIn * ringOut;

      ringRef.current.visible = visAlpha > 0.01;
      outerRingRef.current.visible = visAlpha > 0.01;
      reflectedRingRef.current.visible = visAlpha > 0.01;

      const nameExpand = 1 + smoothstep(4.78, 5.35, t) * 0.12;
      const finalPulse = 1 + Math.exp(-Math.pow((t - 6.62) / 0.16, 2)) * 0.1;
      const dimBehindName =
        1 - smoothstep(4.95, 5.45, t) * 0.56 + smoothstep(6.48, 6.65, t) * 0.42;

      const s = nameExpand * finalPulse;
      ringRef.current.scale.setScalar(s);
      ringRef.current.rotation.z = reducedMotion ? 0 : t * 0.22;

      outerRingRef.current.scale.setScalar(s * 1.07);
      outerRingRef.current.rotation.z = reducedMotion ? 0 : -t * 0.15;

      reflectedRingRef.current.scale.set(s, s * 0.42, 1);
      reflectedRingRef.current.rotation.z = reducedMotion ? 0 : t * 0.22;

      (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
        visAlpha * dimBehindName * 0.85;
      (outerRingRef.current.material as THREE.MeshBasicMaterial).opacity =
        visAlpha * dimBehindName * 0.42;
      (reflectedRingRef.current.material as THREE.MeshBasicMaterial).opacity =
        visAlpha * dimBehindName * 0.16;
    }

    // GPU Ember Uniforms
    if (emberMatRef.current) {
      emberMatRef.current.uniforms.uBurstProgress.value =
        !reducedMotion && t >= 1.96 && t <= 2.95 ? (t - 1.96) / 0.99 : 0;
      emberMatRef.current.uniforms.uConvergeProgress.value =
        !reducedMotion && t >= 4.72 && t <= 5.35 ? (t - 4.72) / 0.63 : 0;
      emberMatRef.current.uniforms.uDissolveProgress.value =
        !reducedMotion && t >= 6.68 && t <= 7.6 ? (t - 6.68) / 0.92 : 0;
    }
  });

  return (
    <>
      <color attach="background" args={['#030303']} />
      <fog attach="fog" args={['#030303', 6, 22]} />

      <ambientLight intensity={0.22} color="#C5A46D" />

      {/* Warm champagne-gold & bronze overhead studio lighting */}
      <spotLight
        ref={goldRimLeftRef}
        position={[-6.8, 5.2, -3.0]}
        angle={0.56}
        penumbra={0.92}
        intensity={0}
        color="#E6C98A"
      />
      <spotLight
        ref={goldRimRightRef}
        position={[6.8, 5.2, -3.0]}
        angle={0.56}
        penumbra={0.92}
        intensity={0}
        color="#C5A46D"
      />

      {/* Champagne-Gold Energy Core Light */}
      <pointLight
        ref={coreLightRef}
        position={[0, 0.65, 0.4]}
        intensity={0}
        distance={16}
        decay={1.6}
        color="#E6C98A"
      />

      {/* Sleek Obsidian Reflective Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial
          color="#070706"
          metalness={0.9}
          roughness={0.24}
        />
      </mesh>

      {/* Floor Warm Gold Reflection Pool */}
      <mesh
        ref={floorPoolRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.135, 0]}
        visible={false}
      >
        <circleGeometry args={[3.2, 48]} />
        <meshBasicMaterial
          color="#C5A46D"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle Floating Golden Dust Motes */}
      <points geometry={dustGeo} frustumCulled={false}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={dustVertexShader}
          fragmentShader={dustFragmentShader}
          uniforms={dustUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Golden Ignition Core Orb */}
      <mesh ref={coreMeshRef} position={[0, 0.55, 0]} visible={false}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshBasicMaterial color="#F5E6C4" transparent opacity={0.95} />
      </mesh>

      {/* Shockwave Rings */}
      <mesh ref={shockwaveRef} position={[0, 0.55, 0]} visible={false}>
        <ringGeometry args={[0.91, 1.0, 64]} />
        <meshBasicMaterial
          color="#E6C98A"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh
        ref={floorShockwaveRef}
        position={[0, -2.12, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.89, 1.02, 64]} />
        <meshBasicMaterial
          color="#C5A46D"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 3D Metallic Champagne-Gold Ring & Floor Reflection Sheen */}
      <mesh ref={ringRef} position={[0, 0.55, 0]} visible={false}>
        <torusGeometry args={[1.72, 0.022, 16, isMobile ? 72 : 120]} />
        <meshBasicMaterial
          color="#E6C98A"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={outerRingRef} position={[0, 0.55, -0.08]} visible={false}>
        <torusGeometry args={[1.9, 0.009, 12, isMobile ? 64 : 100]} />
        <meshBasicMaterial
          color="#A7834E"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh
        ref={reflectedRingRef}
        position={[0, -2.125, -0.35]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      >
        <torusGeometry args={[1.72, 0.048, 12, isMobile ? 64 : 96]} />
        <meshBasicMaterial
          color="#C5A46D"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* GPU Champagne-Gold Sparks & Dissolve Embers */}
      <points geometry={emberGeo} frustumCulled={false}>
        <shaderMaterial
          ref={emberMatRef}
          vertexShader={emberVertexShader}
          fragmentShader={emberFragmentShader}
          uniforms={emberUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
};

export const EnergyEffects: React.FC<EnergyEffectsProps> = ({
  timelineRef,
  isMobile,
  reducedMotion,
  onStatusChange,
}) => {
  return (
    <WebGLErrorBoundary
      fallback={
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#030303]" />
      }
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.55, 10.2], fov: 44, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            onStatusChange?.(`WebGL Active (${gl.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1'})`);
          }}
        >
          <Suspense fallback={null}>
            <StudioSceneContent
              timelineRef={timelineRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
