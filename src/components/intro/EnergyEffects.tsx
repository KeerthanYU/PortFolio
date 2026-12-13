import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLErrorBoundary } from '@/components/three/WebGLErrorBoundary';

interface EnergyEffectsProps {
  timelineRef: React.MutableRefObject<number>;
  isMobile: boolean;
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
    vAlpha = clamp(0.18 + 0.28 * sin(uTime * 0.9 + aPhase), 0.05, 0.45);
  }
`;

const dustFragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.4);
    gl_FragColor = vec4(0.75, 0.84, 1.0, soft * vAlpha);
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

    // Scene 2 outward ignition sparks (burstProgress 0 -> 1)
    if (uBurstProgress > 0.0 && uDissolveProgress <= 0.0) {
      pos += aVelocity * uBurstProgress * 3.8;
      pos.y -= 0.45 * uBurstProgress * uBurstProgress;
    }

    // Scene 4 subtle convergence before name reveal
    if (uConvergeProgress > 0.0 && uDissolveProgress <= 0.0) {
      pos = mix(pos, vec3(0.0, 0.55, 0.0), uConvergeProgress * 0.65);
    }

    // Scene 5 circular ring particle dissolve
    if (uDissolveProgress > 0.0) {
      float angle = aSeed * 6.2831853;
      vec3 ringOrigin = vec3(cos(angle) * 2.1, 0.55 + sin(angle) * 2.1, 0.0);
      vec3 outward = normalize(vec3(cos(angle), sin(angle) * 0.85, (aSeed - 0.5) * 1.4));
      pos = ringOrigin + outward * (uDissolveProgress * (2.6 + fract(aSeed * 7.13) * 3.8));
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (2.2 + fract(aSeed * 13.7) * 2.6) * uPixelRatio * (12.0 / max(-mvPos.z, 1.0));

    float burstAlpha = uBurstProgress > 0.0 ? (1.0 - smoothstep(0.35, 1.0, uBurstProgress)) : 0.0;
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
    vec3 crimson = vec3(1.0, 0.14, 0.22);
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
}> = ({ timelineRef, isMobile }) => {
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const floorShockwaveRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const blueRimLeftRef = useRef<THREE.SpotLight>(null);
  const blueRimRightRef = useRef<THREE.SpotLight>(null);

  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const emberMatRef = useRef<THREE.ShaderMaterial>(null);

  const dustCount = isMobile ? 36 : 85;
  const emberCount = isMobile ? 75 : 160;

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
      const speed = 0.55 + r2 * 1.35;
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
      dustMatRef.current.uniforms.uTime.value = t;
    }

    // Cool blue edge rim lighting emerging during Scene 1 (0 - 1.5s)
    const studioFade = smoothstep(0.2, 1.45, t);
    const blueIntensity = studioFade * (1 - smoothstep(7.2, 8.0, t)) * 18;
    if (blueRimLeftRef.current) blueRimLeftRef.current.intensity = blueIntensity;
    if (blueRimRightRef.current) blueRimRightRef.current.intensity = blueIntensity * 0.9;

    // Camera choreography: slow push-in (0-7s), subtle shake at ignition (2.15s), zoom through ring (7.0-8.0s)
    let camZ = 10.4 - smoothstep(0.0, 5.2, t) * 2.1;
    if (t >= 7.0) {
      camZ -= smoothstep(7.0, 8.0, t) * 4.8;
    }

    let shakeX = 0;
    let shakeY = 0;
    if (t >= 2.12 && t <= 2.65) {
      const decay = 1 - (t - 2.12) / 0.53;
      shakeX = Math.sin(t * 78) * 0.08 * decay * decay;
      shakeY = Math.cos(t * 64) * 0.06 * decay * decay;
    } else if (t >= 0.3 && t < 1.5) {
      // Subtle low-frequency rumble feel
      shakeY = Math.sin(t * 14) * 0.006;
    }

    state.camera.position.set(shakeX, 0.55 + shakeY, camZ);
    state.camera.lookAt(0, 0.45, 0);

    // Scene 2: Central Energy Ignition Core (1.5s - 3.1s)
    const igniteCharge = smoothstep(1.5, 2.15, t);
    const igniteFade = 1 - smoothstep(2.45, 3.25, t);
    const corePulse = igniteCharge * igniteFade;

    if (coreMeshRef.current) {
      const scale = 0.05 + igniteCharge * 0.36 + (t > 2.12 && t < 2.35 ? 0.35 : 0);
      coreMeshRef.current.scale.setScalar(scale * Math.max(0.001, igniteFade));
      coreMeshRef.current.visible = t >= 1.45 && t <= 3.35;
    }

    // Central red energy light illuminating reflective 3D floor
    let heartbeatGlow = 0;
    if (t >= 3.0 && t <= 7.6) {
      const pulseA = Math.exp(-Math.pow((t - 3.35) / 0.14, 2));
      const pulseB = Math.exp(-Math.pow((t - 3.85) / 0.14, 2));
      const pulseC = Math.exp(-Math.pow((t - 4.95) / 0.22, 2));
      const pulseD = Math.exp(-Math.pow((t - 7.05) / 0.2, 2));
      heartbeatGlow = 1.2 + (pulseA + pulseB + pulseC * 1.6 + pulseD * 1.8) * 2.2;
      if (t >= 5.2 && t < 6.9) heartbeatGlow *= 0.6; // dimmed behind name reveal
      heartbeatGlow *= 1 - smoothstep(7.2, 7.85, t);
    }

    if (coreLightRef.current) {
      coreLightRef.current.intensity = Math.max(corePulse * 24, heartbeatGlow * 9);
    }

    // Shockwaves on ignition (2.15s) and final pulse (7.0s)
    if (shockwaveRef.current && floorShockwaveRef.current) {
      const wave1 = t >= 2.12 && t <= 3.1 ? (t - 2.12) / 0.98 : -1;
      const wave2 = t >= 7.0 && t <= 7.85 ? (t - 7.0) / 0.85 : -1;
      const activeWave = wave2 >= 0 ? wave2 : wave1;

      if (activeWave >= 0) {
        shockwaveRef.current.visible = true;
        floorShockwaveRef.current.visible = true;
        const s = 0.2 + activeWave * 5.2;
        shockwaveRef.current.scale.setScalar(s);
        floorShockwaveRef.current.scale.setScalar(s);
        const mat1 = shockwaveRef.current.material as THREE.MeshBasicMaterial;
        const mat2 = floorShockwaveRef.current.material as THREE.MeshBasicMaterial;
        mat1.opacity = (1 - activeWave) * 0.75;
        mat2.opacity = (1 - activeWave) * 0.45;
      } else {
        shockwaveRef.current.visible = false;
        floorShockwaveRef.current.visible = false;
      }
    }

    // Scene 3 -> 5: 3D Reflective Emissive Circular Ring (fades in smoothly as ECG bends 4.1 -> 4.95s)
    if (ringRef.current && outerRingRef.current) {
      const ringIn = smoothstep(4.15, 4.95, t);
      const ringOut = 1 - smoothstep(7.15, 7.65, t);
      const visAlpha = ringIn * ringOut;

      ringRef.current.visible = visAlpha > 0.01;
      outerRingRef.current.visible = visAlpha > 0.01;

      const nameExpand = 1 + smoothstep(5.0, 5.6, t) * 0.14;
      const finalPulse = 1 + Math.exp(-Math.pow((t - 7.05) / 0.16, 2)) * 0.12;
      const dimBehindName = 1 - smoothstep(5.15, 5.65, t) * 0.58 + smoothstep(6.9, 7.08, t) * 0.45;

      ringRef.current.scale.setScalar(nameExpand * finalPulse);
      ringRef.current.rotation.z = t * 0.28;

      outerRingRef.current.scale.setScalar(nameExpand * 1.08 * finalPulse);
      outerRingRef.current.rotation.z = -t * 0.18;

      const matA = ringRef.current.material as THREE.MeshBasicMaterial;
      const matB = outerRingRef.current.material as THREE.MeshBasicMaterial;
      matA.opacity = visAlpha * dimBehindName * 0.85;
      matB.opacity = visAlpha * dimBehindName * 0.35;
    }

    // GPU Ember Uniforms (Ignition sparks, convergence, and Scene 5 dissolve)
    if (emberMatRef.current) {
      emberMatRef.current.uniforms.uBurstProgress.value =
        t >= 2.12 && t <= 3.15 ? (t - 2.12) / 1.03 : 0;
      emberMatRef.current.uniforms.uConvergeProgress.value =
        t >= 4.95 && t <= 5.55 ? (t - 4.95) / 0.6 : 0;
      emberMatRef.current.uniforms.uDissolveProgress.value =
        t >= 7.12 && t <= 8.0 ? (t - 7.12) / 0.88 : 0;
    }
  });

  return (
    <>
      <color attach="background" args={['#030303']} />
      <fog attach="fog" args={['#030303', 6, 21]} />

      {/* Cool blue environmental edge rim lighting */}
      <spotLight
        ref={blueRimLeftRef}
        position={[-7.5, 4.2, -3.5]}
        angle={0.55}
        penumbra={0.9}
        intensity={0}
        color="#2563EB"
      />
      <spotLight
        ref={blueRimRightRef}
        position={[7.5, 4.2, -3.5]}
        angle={0.55}
        penumbra={0.9}
        intensity={0}
        color="#1D4ED8"
      />

      {/* Primary Neon-Red Energy Core Light reflecting onto dark floor */}
      <pointLight
        ref={coreLightRef}
        position={[0, 0.65, 0.3]}
        intensity={0}
        distance={14}
        decay={1.8}
        color="#FF1E2D"
      />

      {/* Dark Reflective 3D Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial
          mirror={0.72}
          blur={isMobile ? [120, 30] : [260, 60]}
          resolution={isMobile ? 256 : 512}
          mixBlur={1}
          mixStrength={18}
          roughness={0.62}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#060608"
          metalness={0.82}
        />
      </mesh>

      {/* Subtle Floating Dust Motes */}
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
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshBasicMaterial color="#FF2A3B" transparent opacity={0.95} />
      </mesh>

      {/* Shockwave Rings (Vertical & Floor Plane) */}
      <mesh ref={shockwaveRef} position={[0, 0.55, 0]} visible={false}>
        <ringGeometry args={[0.92, 1.0, 64]} />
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
        position={[0, -1.63, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.9, 1.02, 64]} />
        <meshBasicMaterial
          color="#DC2626"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 3D Reflective Emissive Circular Ring (visible Scene 3 -> 5, casting mirror reflection on floor) */}
      <mesh ref={ringRef} position={[0, 0.55, 0]} visible={false}>
        <torusGeometry args={[2.1, 0.022, 16, isMobile ? 72 : 120]} />
        <meshBasicMaterial
          color="#FF1E2D"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={outerRingRef} position={[0, 0.55, -0.08]} visible={false}>
        <torusGeometry args={[2.32, 0.008, 12, isMobile ? 64 : 100]} />
        <meshBasicMaterial
          color="#C5A46D"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* GPU Embers & Ring Dissolve Particles */}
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

export const EnergyEffects: React.FC<EnergyEffectsProps> = ({ timelineRef, isMobile }) => {
  return (
    <WebGLErrorBoundary fallback={null}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.55, 10.4], fov: 44, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <StudioSceneContent timelineRef={timelineRef} isMobile={isMobile} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
