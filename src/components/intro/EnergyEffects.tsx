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
    p.y += sin(uTime * 0.45 + aPhase) * 0.12;
    p.x += cos(uTime * 0.35 + aPhase * 1.4) * 0.10;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * uPixelRatio * (14.0 / max(-mvPos.z, 1.0));
    vAlpha = clamp(0.2 + 0.3 * sin(uTime * 0.9 + aPhase), 0.06, 0.48);
  }
`;

const dustFragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.4);
    gl_FragColor = vec4(0.72, 0.84, 1.0, soft * vAlpha);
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
      pos += aVelocity * uBurstProgress * 4.2;
      pos.y -= 0.4 * uBurstProgress * uBurstProgress;
    }

    if (uConvergeProgress > 0.0 && uDissolveProgress <= 0.0) {
      pos = mix(pos, vec3(0.0, 0.55, 0.0), uConvergeProgress * 0.65);
    }

    if (uDissolveProgress > 0.0) {
      float angle = aSeed * 6.2831853;
      vec3 ringOrigin = vec3(cos(angle) * 1.72, 0.55 + sin(angle) * 1.72, 0.0);
      vec3 outward = normalize(vec3(cos(angle), sin(angle) * 0.85, (aSeed - 0.5) * 1.3));
      pos = ringOrigin + outward * (uDissolveProgress * (2.8 + fract(aSeed * 7.13) * 3.8));
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (2.4 + fract(aSeed * 13.7) * 2.8) * uPixelRatio * (13.0 / max(-mvPos.z, 1.0));

    float burstAlpha = uBurstProgress > 0.0 ? (1.0 - smoothstep(0.38, 1.0, uBurstProgress)) : 0.0;
    float dissolveAlpha = uDissolveProgress > 0.0 ? (1.0 - smoothstep(0.25, 1.0, uDissolveProgress)) : 0.0;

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
    vec3 crimson = vec3(1.0, 0.16, 0.24);
    vec3 gold = vec3(0.95, 0.76, 0.45);
    vec3 col = mix(crimson, gold, step(0.76, vColorMix));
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
  const blueRimLeftRef = useRef<THREE.SpotLight>(null);
  const blueRimRightRef = useRef<THREE.SpotLight>(null);

  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const emberMatRef = useRef<THREE.ShaderMaterial>(null);

  const dustCount = isMobile ? 36 : 85;
  const emberCount = isMobile ? 75 : 165;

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
      pos[i * 3 + 1] = -0.6 + r2 * 5.2;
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

      pos[i * 3] = (r1 - 0.5) * 0.25;
      pos[i * 3 + 1] = 0.55 + (r2 - 0.5) * 0.25;
      pos[i * 3 + 2] = (r3 - 0.5) * 0.25;

      const angle = r1 * Math.PI * 2;
      const speed = 0.65 + r2 * 1.4;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = (r3 - 0.35) * speed * 1.1;
      vel[i * 3 + 2] = (r2 - 0.5) * 0.9;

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

    const studioFade = smoothstep(0.15, 1.4, t);
    const blueIntensity = studioFade * (1 - smoothstep(7.2, 8.0, t)) * 22;
    if (blueRimLeftRef.current) blueRimLeftRef.current.intensity = blueIntensity;
    if (blueRimRightRef.current) blueRimRightRef.current.intensity = blueIntensity * 0.9;

    // Camera choreography (stationary under reducedMotion)
    let camZ = reducedMotion ? 8.8 : 10.4 - smoothstep(0.0, 5.2, t) * 2.1;
    if (!reducedMotion && t >= 7.0) {
      camZ -= smoothstep(7.0, 8.0, t) * 4.8;
    }

    let shakeX = 0;
    let shakeY = 0;
    if (!reducedMotion && t >= 2.1 && t <= 2.68) {
      const decay = 1 - (t - 2.1) / 0.58;
      shakeX = Math.sin(t * 78) * 0.08 * decay * decay;
      shakeY = Math.cos(t * 64) * 0.06 * decay * decay;
    } else if (!reducedMotion && t >= 0.3 && t < 1.5) {
      shakeY = Math.sin(t * 14) * 0.006;
    }

    state.camera.position.set(shakeX, 0.55 + shakeY, camZ);
    state.camera.lookAt(0, 0.45, 0);

    // Scene 2: Ignition Core
    const igniteCharge = smoothstep(1.45, 2.15, t);
    const igniteFade = 1 - smoothstep(2.45, 3.3, t);
    const corePulse = igniteCharge * igniteFade;

    if (coreMeshRef.current) {
      const scale = 0.06 + igniteCharge * 0.42 + (t > 2.1 && t < 2.4 ? 0.38 : 0);
      coreMeshRef.current.scale.setScalar(scale * Math.max(0.001, igniteFade));
      coreMeshRef.current.visible = t >= 1.4 && t <= 3.35;
    }

    let heartbeatGlow = 0;
    if (t >= 3.0 && t <= 7.7) {
      const pulseA = Math.exp(-Math.pow((t - 3.35) / 0.14, 2));
      const pulseB = Math.exp(-Math.pow((t - 3.85) / 0.14, 2));
      const pulseC = Math.exp(-Math.pow((t - 4.95) / 0.22, 2));
      const pulseD = Math.exp(-Math.pow((t - 7.05) / 0.2, 2));
      heartbeatGlow = 1.4 + (pulseA + pulseB + pulseC * 1.6 + pulseD * 1.8) * 2.4;
      if (t >= 5.2 && t < 6.9) heartbeatGlow *= 0.58;
      heartbeatGlow *= 1 - smoothstep(7.2, 7.85, t);
    }

    const activeRedEnergy = Math.max(corePulse, heartbeatGlow * 0.35);

    if (coreLightRef.current) {
      coreLightRef.current.intensity = Math.max(corePulse * 32, heartbeatGlow * 14);
    }

    // Floor red radial reflection pool under core & ring
    if (floorPoolRef.current) {
      floorPoolRef.current.visible = activeRedEnergy > 0.02;
      const mat = floorPoolRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(0.42, activeRedEnergy * 0.45);
      floorPoolRef.current.scale.setScalar(1.2 + activeRedEnergy * 0.9);
    }

    // Shockwave rings
    if (shockwaveRef.current && floorShockwaveRef.current) {
      const wave1 = t >= 2.1 && t <= 3.15 ? (t - 2.1) / 1.05 : -1;
      const wave2 = t >= 7.0 && t <= 7.85 ? (t - 7.0) / 0.85 : -1;
      const activeWave = wave2 >= 0 ? wave2 : wave1;

      if (activeWave >= 0) {
        shockwaveRef.current.visible = true;
        floorShockwaveRef.current.visible = true;
        const s = 0.25 + activeWave * 5.6;
        shockwaveRef.current.scale.setScalar(s);
        floorShockwaveRef.current.scale.setScalar(s);
        (shockwaveRef.current.material as THREE.MeshBasicMaterial).opacity =
          (1 - activeWave) * 0.88;
        (floorShockwaveRef.current.material as THREE.MeshBasicMaterial).opacity =
          (1 - activeWave) * 0.55;
      } else {
        shockwaveRef.current.visible = false;
        floorShockwaveRef.current.visible = false;
      }
    }

    // 3D Emissive Circular Ring & Floor Reflection Mesh
    if (ringRef.current && outerRingRef.current && reflectedRingRef.current) {
      const ringIn = smoothstep(4.1, 4.95, t);
      const ringOut = 1 - smoothstep(7.15, 7.7, t);
      const visAlpha = ringIn * ringOut;

      ringRef.current.visible = visAlpha > 0.01;
      outerRingRef.current.visible = visAlpha > 0.01;
      reflectedRingRef.current.visible = visAlpha > 0.01;

      const nameExpand = 1 + smoothstep(5.0, 5.6, t) * 0.14;
      const finalPulse = 1 + Math.exp(-Math.pow((t - 7.05) / 0.16, 2)) * 0.12;
      const dimBehindName =
        1 - smoothstep(5.15, 5.65, t) * 0.58 + smoothstep(6.9, 7.08, t) * 0.45;

      const s = nameExpand * finalPulse;
      ringRef.current.scale.setScalar(s);
      ringRef.current.rotation.z = reducedMotion ? 0 : t * 0.28;

      outerRingRef.current.scale.setScalar(s * 1.07);
      outerRingRef.current.rotation.z = reducedMotion ? 0 : -t * 0.18;

      // Foreshortened reflection shimmering directly atop the studio floor (y = -2.15)
      reflectedRingRef.current.scale.set(s, s * 0.42, 1);
      reflectedRingRef.current.rotation.z = reducedMotion ? 0 : t * 0.28;

      (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
        visAlpha * dimBehindName * 0.9;
      (outerRingRef.current.material as THREE.MeshBasicMaterial).opacity =
        visAlpha * dimBehindName * 0.42;
      (reflectedRingRef.current.material as THREE.MeshBasicMaterial).opacity =
        visAlpha * dimBehindName * 0.16;
    }

    // GPU Ember Uniforms
    if (emberMatRef.current) {
      emberMatRef.current.uniforms.uBurstProgress.value =
        !reducedMotion && t >= 2.1 && t <= 3.15 ? (t - 2.1) / 1.05 : 0;
      emberMatRef.current.uniforms.uConvergeProgress.value =
        !reducedMotion && t >= 4.95 && t <= 5.55 ? (t - 4.95) / 0.6 : 0;
      emberMatRef.current.uniforms.uDissolveProgress.value =
        !reducedMotion && t >= 7.1 && t <= 8.0 ? (t - 7.1) / 0.9 : 0;
    }
  });

  return (
    <>
      <color attach="background" args={['#030303']} />
      <fog attach="fog" args={['#030303', 6, 22]} />

      <ambientLight intensity={0.18} color="#1E3A8A" />

      {/* Cool blue edge rim spotlights */}
      <spotLight
        ref={blueRimLeftRef}
        position={[-7.5, 4.2, -3.5]}
        angle={0.58}
        penumbra={0.9}
        intensity={0}
        color="#2563EB"
      />
      <spotLight
        ref={blueRimRightRef}
        position={[7.5, 4.2, -3.5]}
        angle={0.58}
        penumbra={0.9}
        intensity={0}
        color="#1D4ED8"
      />

      {/* Red Energy Core Light */}
      <pointLight
        ref={coreLightRef}
        position={[0, 0.65, 0.4]}
        intensity={0}
        distance={16}
        decay={1.6}
        color="#FF1E2D"
      />

      {/* Sleek Dark Reflective Obsidian Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial
          color="#060609"
          metalness={0.86}
          roughness={0.28}
        />
      </mesh>

      {/* Floor Red Reflection Light Pool */}
      <mesh
        ref={floorPoolRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2.135, 0]}
        visible={false}
      >
        <circleGeometry args={[3.2, 48]} />
        <meshBasicMaterial
          color="#DC2626"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle Dust Motes */}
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

      {/* Ignition Core Orb */}
      <mesh ref={coreMeshRef} position={[0, 0.55, 0]} visible={false}>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshBasicMaterial color="#FF2A3B" transparent opacity={0.96} />
      </mesh>

      {/* Shockwave Rings */}
      <mesh ref={shockwaveRef} position={[0, 0.55, 0]} visible={false}>
        <ringGeometry args={[0.9, 1.0, 64]} />
        <meshBasicMaterial
          color="#FF3B4E"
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
        <ringGeometry args={[0.88, 1.02, 64]} />
        <meshBasicMaterial
          color="#DC2626"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 3D Emissive Circular Ring & Floor Reflection */}
      <mesh ref={ringRef} position={[0, 0.55, 0]} visible={false}>
        <torusGeometry args={[1.72, 0.026, 16, isMobile ? 72 : 120]} />
        <meshBasicMaterial
          color="#FF1E2D"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={outerRingRef} position={[0, 0.55, -0.08]} visible={false}>
        <torusGeometry args={[1.9, 0.01, 12, isMobile ? 64 : 100]} />
        <meshBasicMaterial
          color="#C5A46D"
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
        <torusGeometry args={[1.72, 0.055, 12, isMobile ? 64 : 96]} />
        <meshBasicMaterial
          color="#DC2626"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* GPU Embers & Dissolve Particles */}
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
          camera={{ position: [0, 0.55, 10.4], fov: 44, near: 0.1, far: 45 }}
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
