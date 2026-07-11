/**
 * COHESION SYNERGY v0.19 — Photon Orbs (White System, ink-on-paper)
 *
 * 9 orbs is canonical (WEL9 hard constraint).
 *
 * v0.18 raymarched volumetric glow into a dark firmament — warm amber
 * cores, cool cyan haze. The White System reference HTMLs invert that:
 * this is a field instrument on white paper, so orbs read as
 * ink-marks / registration points, not fog volumes:
 *
 *   • Core   = graphite ink (--bone #1E1E1E), 3D noise fbm gives the
 *              interior a subtle pigment grain instead of a solid dot.
 *   • Halo   = lavender wash (--lavender #B3B2DA) at very low density,
 *              like a Turrell veil around the ink dot.
 *   • Active = electric indigo (--indigo #0333FF) ring only on the
 *              currently active orb (uActive uniform, 0..1 smooth).
 *   • Binding circle turns from cyan → graphite hairline.
 *
 * Blending flips to NormalBlending because additive-on-white erases
 * the mark. The raymarch still runs (32 steps × 9 = 288 samples/frame)
 * but now accumulates alpha of a *darkening* rather than brightening
 * — this is pigment absorbing light, not light emitting light.
 */
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const VERT = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vEye;
  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vEye = (cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform vec3  uInk;        // graphite core color
  uniform vec3  uWash;       // lavender halo color
  uniform vec3  uActiveRing; // indigo ring color (electric activation)
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;  // 0.7 default, 1.0 when active
  uniform float uActive;     // 0..1 activation strength
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vEye;

  float hash(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
  float noise(vec3 p){
    vec3 i=floor(p); vec3 f=fract(p);
    f = f*f*(3.0-2.0*f);
    float n =
      mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x),
              mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
              mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
    return n;
  }
  float fbm(vec3 p){
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 4; i++){
      v += a * noise(p);
      p = p * 2.03 + vec3(0.13, 0.27, 0.41);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 ro = vLocalPos;
    vec3 rd = normalize(-vEye);

    float b = dot(ro, rd);
    float c = dot(ro, ro) - 1.0;
    float disc = b*b - c;
    float tExit = max(-b + sqrt(max(disc, 0.0)), 0.0);

    const int STEPS = 32;
    float dt = tExit / float(STEPS);
    float acc = 0.0;
    vec3 col = vec3(0.0);

    float tDrift = uTime * 0.14 + uSeed;
    for (int i = 0; i < 32; i++) {
      vec3 p = ro + rd * (float(i) * dt);
      float r = length(p);
      // Sharp inner core (ink) transitioning to soft outer wash (lavender)
      float core = exp(-r * 3.6);           // tight graphite core
      float halo = exp(-r * 1.4) - core;    // outer lavender wash
      float n = fbm(p * 2.6 + vec3(tDrift, -uTime * 0.10, uTime * 0.07));
      float density = (core * (0.6 + n * 0.7) + halo * (0.10 + n * 0.15));
      // Pigment color: graphite in core, lavender in halo
      vec3 stepCol = mix(uWash, uInk, core / max(core + halo * 0.4, 0.001));
      col += stepCol * density * dt;
      acc += density * dt * 0.85;
      if (acc > 1.0) break;
    }

    // Activation ring — thin electric indigo band near the silhouette
    // Only visible when uActive > 0. Sharp ring at r ≈ 0.86 of local radius.
    float ringR = 1.0 - length(vLocalPos) * 0.86;
    float ring = smoothstep(0.02, 0.0, abs(ringR)) * uActive;
    col = mix(col, uActiveRing, ring * 0.9);
    acc = max(acc, ring * 0.7);

    float alpha = clamp(acc * uIntensity, 0.0, 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`;

function PhotonOrb({
  position,
  index,
  scale = 0.18,
  active = false,
}: {
  position: [number, number, number];
  index: number;
  scale?: number;
  active?: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uInk: { value: new THREE.Color('#1E1E1E') },      // --bone
        uWash: { value: new THREE.Color('#B3B2DA') },     // --lavender
        uActiveRing: { value: new THREE.Color('#0333FF') }, // --indigo
        uTime: { value: 0 },
        uSeed: { value: index * 1.37 },
        uIntensity: { value: 0.85 },
        uActive: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      // Normal blend so ink lands on paper. Additive would erase on white.
      blending: THREE.NormalBlending,
      side: THREE.BackSide,
    });
  }, [index]);

  // Smoothly track active state via uniform (avoids a shader recompile)
  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    const target = active ? 1 : 0;
    const cur = matRef.current.uniforms.uActive.value as number;
    matRef.current.uniforms.uActive.value = cur + (target - cur) * 0.08;
  });

  return (
    <mesh
      position={position}
      scale={scale}
      ref={(m) => {
        if (m) matRef.current = (m as THREE.Mesh).material as THREE.ShaderMaterial;
      }}
    >
      <sphereGeometry args={[1, 48, 48]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export function PhotonOrbs() {
  const groupRef = useRef<THREE.Group>(null!);
  const positions = useMemo(() => {
    const out: Array<{ pos: [number, number, number]; scale: number }> = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const r = 3.0;
      out.push({
        pos: [Math.cos(a) * r, 1.6 + Math.sin(a * 1.3) * 0.25, Math.sin(a) * r],
        // Smaller than v0.18 volumetric orbs — these are pigment marks, not fog
        scale: 0.22 + (i % 3) * 0.04,
      });
    }
    return out;
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.025;
    }
  });

  // For v0.19 the "active" orb rotates slowly through the constellation
  // as a demo — the real activation state will be wired to the world
  // store card/rail selection in a follow-up pass.
  const activeIndex = useMemo(() => Math.floor(Math.random() * 9), []);

  return (
    <group ref={groupRef}>
      {positions.map((p, i) => (
        <PhotonOrb
          key={i}
          position={p.pos}
          index={i}
          scale={p.scale}
          active={i === activeIndex}
        />
      ))}
      {/* Binding circle — graphite hairline, replaces the v0.18 cyan ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.55, 0]}>
        <ringGeometry args={[2.96, 2.98, 128]} />
        <meshBasicMaterial color={'#1E1E1E'} transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
