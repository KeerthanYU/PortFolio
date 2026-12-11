import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GeometricCoreProps {
  isMobile?: boolean;
  reducedMotion?: boolean;
  scrollProgress?: number;
}

const ribbonVertexShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle liquid breathing micro-undulation along the ribbon
    float wave = sin(uv.x * 10.0 - uTime * 0.75) * 0.045;
    pos += normal * wave;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const ribbonFragmentShader = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uMouse;

  // Cosine palette tuned strictly to obsidian studio metal + cyan, cobalt, violet & platinum highlights
  vec3 studioSpectrum(float t) {
    vec3 cObsidian = vec3(0.025, 0.035, 0.065);
    vec3 cCobalt   = vec3(0.145, 0.388, 0.922);
    vec3 cCyan     = vec3(0.024, 0.714, 0.831);
    vec3 cViolet   = vec3(0.545, 0.361, 0.965);
    vec3 cPlatinum = vec3(0.92,  0.96,  1.00);

    float phase = fract(t);
    if (phase < 0.28) return mix(cObsidian, cCobalt, phase / 0.28);
    if (phase < 0.56) return mix(cCobalt, cCyan, (phase - 0.28) / 0.28);
    if (phase < 0.80) return mix(cCyan, cViolet, (phase - 0.56) / 0.24);
    return mix(cViolet, cPlatinum, (phase - 0.80) / 0.20);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 R = reflect(-V, N);

    // Studio key & rim lights responsive to subtle cursor shift
    vec3 keyLightDir = normalize(vec3(-0.6 + uMouse.x * 0.45, 0.85 + uMouse.y * 0.25, 0.75));
    vec3 rimLightDir = normalize(vec3(0.85, -0.35, 0.55));
    vec3 fillLightDir = normalize(vec3(0.25, 0.95, -0.3));

    float ndotv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndotv, 2.35);

    // Dual glossy specular bands replicating liquid glass-chrome studio reflections
    float specKey = pow(max(dot(R, keyLightDir), 0.0), 34.0);
    float specBroad = pow(max(dot(R, keyLightDir), 0.0), 7.0);
    float specRim = pow(max(dot(R, rimLightDir), 0.0), 22.0);
    float specFill = pow(max(dot(R, fillLightDir), 0.0), 14.0);

    // Thin-film dispersion coordinate mapped smoothly along normal reflection and curve UV
    float thinFilm = dot(N, vec3(0.45, 0.75, 0.35)) * 0.52 + vUv.x * 0.68 + vUv.y * 0.32 + uTime * 0.045;
    vec3 dispersion = studioSpectrum(thinFilm);

    vec3 deepBody = vec3(0.015, 0.02, 0.04);
    vec3 studioGlow = mix(deepBody, dispersion, 0.35 + fresnel * 0.78);

    // High-contrast liquid specular streaks
    vec3 color = studioGlow;
    color += vec3(0.024, 0.714, 0.831) * specBroad * 0.58;
    color += vec3(0.545, 0.361, 0.965) * specRim * 0.65;
    color += vec3(0.22, 0.52, 0.96) * specFill * 0.35;
    color += vec3(0.95, 0.98, 1.0) * specKey * 0.92;

    // Subtle edge luminosity
    color += dispersion * pow(fresnel, 1.8) * 0.42;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const GeometricCore: React.FC<GeometricCoreProps> = ({
  isMobile = false,
  reducedMotion = false,
  scrollProgress = 0,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreClusterRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);
  const ribbonMaterialRef = useRef<THREE.ShaderMaterial>(null);

  // Sculpted S-curve sweeping ribbon mirroring the reference's dramatic diagonal liquid curve
  const ribbonGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-6.4, -3.1, -1.3),
        new THREE.Vector3(-3.3, -0.55, 0.75),
        new THREE.Vector3(-1.35, -0.95, 0.25),
        new THREE.Vector3(0.35, -2.35, 0.85),
        new THREE.Vector3(3.15, -1.95, 0.15),
        new THREE.Vector3(6.4, -0.65, -1.2),
      ],
      false,
      'catmullrom',
      0.55
    );

    const tubularSegments = isMobile ? 110 : 190;
    const radialSegments = isMobile ? 28 : 44;
    const tube = new THREE.TubeGeometry(curve, tubularSegments, 0.56, radialSegments, false);

    // Sculpt variable ribbon profile (flatten subtly & flare near left crest for liquid sculpture look)
    const pos = tube.attributes.position;
    const uv = tube.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const t = uv.getX(i);
      const scalePinch = 0.72 + 0.38 * Math.sin(t * Math.PI) + 0.18 * Math.cos(t * Math.PI * 3.0);
      const center = curve.getPointAt(Math.min(1, Math.max(0, t)));
      const dx = pos.getX(i) - center.x;
      const dy = pos.getY(i) - center.y;
      const dz = pos.getZ(i) - center.z;
      pos.setXYZ(
        i,
        center.x + dx * scalePinch * 1.08,
        center.y + dy * scalePinch * 0.82,
        center.z + dz * scalePinch * 1.15
      );
    }
    tube.computeVertexNormals();
    return tube;
  }, [isMobile]);

  // Interconnected computational core nodes + links
  const { nodePositions, linkGeometry } = useMemo(() => {
    const icosa = new THREE.IcosahedronGeometry(1.18, 0);
    const posAttr = icosa.attributes.position;
    const uniquePoints: THREE.Vector3[] = [];

    for (let i = 0; i < posAttr.count; i++) {
      const pt = new THREE.Vector3().fromBufferAttribute(posAttr, i);
      if (!uniquePoints.some((existing) => existing.distanceToSquared(pt) < 0.001)) {
        uniquePoints.push(pt);
      }
    }
    icosa.dispose();

    const linePoints: number[] = [];
    for (let i = 0; i < uniquePoints.length; i++) {
      for (let j = i + 1; j < uniquePoints.length; j++) {
        if (uniquePoints[i].distanceTo(uniquePoints[j]) < 1.38) {
          linePoints.push(
            uniquePoints[i].x,
            uniquePoints[i].y,
            uniquePoints[i].z,
            uniquePoints[j].x,
            uniquePoints[j].y,
            uniquePoints[j].z
          );
        }
      }
    }

    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
    return { nodePositions: uniquePoints, linkGeometry: lines };
  }, []);

  const ribbonUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useEffect(() => {
    return () => {
      ribbonGeometry.dispose();
      linkGeometry.dispose();
    };
  }, [ribbonGeometry, linkGeometry]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    if (ribbonMaterialRef.current) {
      if (!reducedMotion) {
        ribbonMaterialRef.current.uniforms.uTime.value = t;
      }
      ribbonMaterialRef.current.uniforms.uMouse.value.lerp(
        new THREE.Vector2(pointerX, pointerY),
        0.06
      );
    }

    if (groupRef.current) {
      const targetRotX = pointerY * 0.08 + scrollProgress * 0.16;
      const targetRotY = pointerX * 0.12 - scrollProgress * 0.22;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.05);
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -scrollProgress * 0.7,
        0.06
      );
    }

    if (!reducedMotion && coreClusterRef.current) {
      coreClusterRef.current.rotation.y += delta * 0.22;
      coreClusterRef.current.rotation.x = Math.sin(t * 0.45) * 0.14;
      coreClusterRef.current.position.y = (isMobile ? 1.55 : 1.35) + Math.sin(t * 0.8) * 0.08;
    }

    if (!reducedMotion && ringOneRef.current && ringTwoRef.current) {
      ringOneRef.current.rotation.z += delta * 0.26;
      ringTwoRef.current.rotation.x -= delta * 0.18;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Primary sweeping liquid-obsidian iridescent ribbon (Hero Signature Sculpture) */}
      <mesh
        geometry={ribbonGeometry}
        position={[0, isMobile ? -0.55 : -0.15, isMobile ? -0.9 : 0]}
        scale={isMobile ? 0.72 : 1}
      >
        <shaderMaterial
          ref={ribbonMaterialRef}
          vertexShader={ribbonVertexShader}
          fragmentShader={ribbonFragmentShader}
          uniforms={ribbonUniforms}
        />
      </mesh>

      {/* Computational Core & Orbital Rings nestled cleanly in upper-right depth */}
      <group
        ref={coreClusterRef}
        position={isMobile ? [1.25, 1.55, -2.5] : [3.25, 1.35, -2.2]}
        scale={isMobile ? 0.56 : 0.78}
      >
        {/* Translucent inner icosahedron crystal */}
        <mesh>
          <icosahedronGeometry args={[0.88, 0]} />
          <meshPhysicalMaterial
            color="#0B132B"
            emissive="#1e1b4b"
            emissiveIntensity={0.45}
            metalness={0.25}
            roughness={0.14}
            transmission={0.4}
            thickness={1.2}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Fine glowing cyan/violet lattice */}
        <lineSegments geometry={linkGeometry}>
          <lineBasicMaterial color="#06B6D4" transparent opacity={0.42} />
        </lineSegments>

        {/* Interconnected vertex nodes */}
        {nodePositions.map((pt, idx) => (
          <mesh key={idx} position={[pt.x, pt.y, pt.z]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#06B6D4' : '#8B5CF6'} />
          </mesh>
        ))}

        {/* Metallic orbital rings */}
        <mesh ref={ringOneRef} rotation={[Math.PI * 0.36, 0.25, 0]}>
          <torusGeometry args={[1.62, 0.014, 12, isMobile ? 64 : 110]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#06B6D4"
            emissiveIntensity={0.55}
            metalness={0.85}
            roughness={0.2}
            transparent
            opacity={0.62}
          />
        </mesh>

        <mesh ref={ringTwoRef} rotation={[-Math.PI * 0.28, -0.4, 0.5]}>
          <torusGeometry args={[2.02, 0.011, 12, isMobile ? 64 : 110]} />
          <meshStandardMaterial
            color="#A78BFA"
            emissive="#8B5CF6"
            emissiveIntensity={0.45}
            metalness={0.85}
            roughness={0.25}
            transparent
            opacity={0.42}
          />
        </mesh>
      </group>
    </group>
  );
};
