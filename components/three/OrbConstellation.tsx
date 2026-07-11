'use client';

import { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { lightTrace } from '@/lib/light-trace-bus';

/**
 * OrbConstellation — N clustered particle orbs arranged as a CIRCLE that
 * begins as a vertical disc facing the viewer (a luminous Halo on first
 * load) and then TILTS forward into a true orbit as the page scrolls.
 *
 * Hero usage rules:
 *   - Tone is intentionally UNIFORM (single quicksilver / pearlescent
 *     palette) so the hero reads as one cohesive constellation rather
 *     than nine competing brand colors. The hero orbs do NOT directly
 *     map to advisors — they are the welcoming light of COHESION.
 *   - The smaller advisor-card orbs (see <ParticleOrbCard />) remain
 *     individually tinted as pulsating placeholders for future
 *     Gaussian-splat / NeRF face captures.
 *
 * Motion:
 *   - Start state (scroll = 0): vertical ring on the XY plane (camera-
 *     facing disc), gently breathing, gently spinning around its facing
 *     axis like a halo.
 *   - As scroll progresses, the ring tilts forward by up to ~75° — the
 *     viewer experiences the halo opening into an orbit beneath them.
 *   - Y-axis rotation accelerates with scroll velocity (orbiting AS the
 *     user navigates), with a smooth exponential easing so transitions
 *     never feel jolted.
 *
 * Real WebGL2 points — ~220 per orb × 9 = ~2000 additive points. Mobile
 * cuts particle count in half. DPR cap [1, 1.5].
 */

export interface ConstellationOrb {
  /**
   * Optional per-orb tint override. When omitted the orb takes the
   * shared `uniformTint` of the constellation (recommended for the
   * hero — keeps the halo cohesive).
   */
  tint?: string;
  /** Optional label paired with this orb (for ARIA / future hover). */
  label?: string;
}

interface Props {
  /** 9 orbs by default — the COHESION council, rendered as one halo */
  orbs: ConstellationOrb[];
  /** Radius of the ring in world units */
  ringRadius?: number;
  /** Base rotation speed (rad/sec) */
  baseSpeed?: number;
  /** Per-orb particle count (will be halved on mobile) */
  particleCount?: number;
  /** CSS size of the host canvas */
  size?: number | string;
  className?: string;
  /** Index of the currently-active orb (gets a brightness boost). -1 for none. */
  activeIndex?: number;
  /**
   * Uniform tone for the hero halo. Default is a soft quicksilver /
   * pearlescent white that reads as one cohesive light source rather
   * than competing brand colors.
   */
  uniformTint?: string;
  /**
   * Maximum forward tilt (radians) at full scroll. Default ~75°.
   * The ring starts vertical (0) and lays down toward horizontal as
   * the user scrolls.
   */
  maxTilt?: number;
}

export function OrbConstellation({
  orbs,
  ringRadius = 1.6,
  baseSpeed = 0.18,
  particleCount = 220,
  size = '100%',
  className,
  activeIndex = -1,
  uniformTint = '#D8E2F0',
  maxTilt = Math.PI * 0.42, // ~76°
}: Props) {
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
  const count = isMobile ? Math.round(particleCount / 2) : particleCount;

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.4, 5.4], fov: 38, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.35} />
        <RingScene
          orbs={orbs}
          ringRadius={ringRadius}
          baseSpeed={baseSpeed}
          count={count}
          activeIndex={activeIndex}
          uniformTint={uniformTint}
          maxTilt={maxTilt}
        />
      </Canvas>
    </div>
  );
}

interface RingProps {
  orbs: ConstellationOrb[];
  ringRadius: number;
  baseSpeed: number;
  count: number;
  activeIndex: number;
  uniformTint: string;
  maxTilt: number;
}

function RingScene({
  orbs,
  ringRadius,
  baseSpeed,
  count,
  activeIndex,
  uniformTint,
  maxTilt,
}: RingProps) {
  const ringRef = useRef<THREE.Group>(null);
  const scrollVel = useRef(0);      // smoothed scroll velocity (drives spin boost)
  const scrollProg = useRef(0);     // smoothed scroll progress 0..1 (drives tilt)
  const tiltCurrent = useRef(0);    // current eased tilt angle
  const yaw = useRef(0);            // accumulated yaw
  const lastScroll = useRef(0);
  const lastT = useRef(0);
  // Mouse parallax — smoothed cursor offset from viewport center, range -1..1
  const mouseTargetX = useRef(0);
  const mouseTargetY = useRef(0);
  const mouseX = useRef(0);
  const mouseY = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScroll.current = window.scrollY;
    const onMouseMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      mouseTargetX.current = (e.clientX / w) * 2 - 1;
      mouseTargetY.current = (e.clientY / h) * 2 - 1;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  // Compute angular positions evenly around the ring
  const angles = useMemo(
    () => orbs.map((_, i) => (i / orbs.length) * Math.PI * 2),
    [orbs],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const dt = Math.max(0.001, Math.min(0.1, t - lastT.current));
    lastT.current = t;

    if (typeof window !== 'undefined') {
      const s = window.scrollY;
      // Scroll velocity (px/sec → normalized) drives ring SPIN boost
      const v = Math.min(1.5, Math.abs(s - lastScroll.current) / (dt * 1400));
      scrollVel.current = scrollVel.current * 0.85 + v * 0.15;

      // Scroll progress (0..1 across the first ~1.4 viewport heights)
      // drives the FORWARD TILT — halo opens into orbit
      const vh = window.innerHeight || 800;
      const targetProg = Math.min(1, s / (vh * 1.4));
      // exponential easing toward target for smooth dynamic transitions
      scrollProg.current += (targetProg - scrollProg.current) * Math.min(1, dt * 3.2);

      lastScroll.current = s;
    }

    if (ringRef.current) {
      // Yaw — base orbit + scroll-velocity boost
      const boost = 1 + scrollVel.current * 4.0;
      yaw.current += baseSpeed * boost * dt;

      // Ease-in-out tilt curve — feels organic rather than linear
      const p = scrollProg.current;
      const eased = p < 0.5
        ? 2 * p * p
        : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const targetTilt = eased * maxTilt;
      tiltCurrent.current += (targetTilt - tiltCurrent.current) * Math.min(1, dt * 4.0);

      // Compose: start as vertical disc facing camera (rotation.x = π/2
      // would lay it flat). We rotate around X to tilt the ring's plane
      // forward, then around Y for the orbit yaw.
      // Mouse parallax — lerp toward target (~6% per frame for smoothness)
      mouseX.current += (mouseTargetX.current - mouseX.current) * Math.min(1, dt * 4.0);
      mouseY.current += (mouseTargetY.current - mouseY.current) * Math.min(1, dt * 4.0);

      // Compose tilt + parallax: cursor adds ~5% rotation + small position drift
      ringRef.current.rotation.x = tiltCurrent.current + mouseY.current * 0.08;
      ringRef.current.rotation.y = yaw.current + mouseX.current * 0.18;
      // gentle Z wobble keeps the halo from feeling mechanical
      ringRef.current.rotation.z = Math.sin(t * 0.11) * 0.035 + mouseX.current * 0.04;
      // Position drift — subtle 3D depth response
      ringRef.current.position.x = mouseX.current * 0.18;
      ringRef.current.position.y = -mouseY.current * 0.12;
    }
  });

  return (
    <group ref={ringRef}>
      {orbs.map((orb, i) => {
        const a = angles[i];
        // Place orbs ON THE XY PLANE so the ring starts vertical
        // (facing the camera as a halo). After tilt, they end on the
        // XZ plane (true overhead orbit).
        const x = Math.cos(a) * ringRadius;
        const y = Math.sin(a) * ringRadius;
        const z = 0;
        // Per-orb tint defaults to the uniform halo tone — the hero
        // intentionally reads as one light source, not 9 brand colors.
        const tint = orb.tint ?? uniformTint;
        return (
          <ClusterOrb
            key={i}
            position={[x, y, z]}
            tint={tint}
            phase={i * 0.7}
            count={count}
            radius={0.34}
            active={i === activeIndex}
          />
        );
      })}
    </group>
  );
}

interface ClusterProps {
  position: [number, number, number];
  tint: string;
  phase: number;
  count: number;
  radius: number;
  active: boolean;
}

function ClusterOrb({ position, tint, phase, count, radius, active }: ClusterProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.32);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      positions[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      positions[i * 3 + 2] = Math.cos(phi) * r;
      seeds[i * 3 + 0] = theta;
      seeds[i * 3 + 1] = phi;
      seeds[i * 3 + 2] = Math.random();
    }
    return { positions, seeds };
  }, [count]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));
    return g;
  }, [positions, seeds]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRadius: { value: radius },
        uPhase: { value: phase },
        uTint: { value: new THREE.Color(tint) },
        uIntensity: { value: 1.0 },
        uPulse: { value: 0.65 },
      },
      vertexShader: /* glsl */ `
        precision highp float;
        attribute vec3 seed;
        uniform float uTime;
        uniform float uRadius;
        uniform float uPhase;
        uniform float uPulse;
        varying float vAlpha;

        mat3 rotY(float a){
          float c = cos(a); float s = sin(a);
          return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
        }

        void main() {
          float breath = 1.0 + 0.12 * sin((uTime / 5.6) * 6.2831 + uPhase + seed.z * 6.2831);
          float wobble = 0.04 * sin(uTime * 1.4 + seed.x * 6.0);
          float pulse = 1.0 + 0.08 * (uPulse - 0.65);
          vec3 pos = position * (breath + wobble) * pulse * uRadius / 0.42;

          float spin = (uTime / 16.0) * 6.2831 + uPhase;
          pos = rotY(spin) * pos;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float dist = -mvPosition.z;
          float sz = (2.6 + 1.6 * sin(uTime * 0.9 + seed.z * 9.0)) * (1.0 / max(0.1, dist));
          gl_PointSize = clamp(sz * 90.0, 1.4, 5.5);

          float a = 0.55 + 0.45 * sin((uTime / 5.6) * 6.2831 + uPhase + seed.z * 6.2831);
          float shellBoost = smoothstep(0.18, 0.42, length(position));
          vAlpha = a * (0.55 + 0.45 * shellBoost);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uTint;
        uniform float uIntensity;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          float core = smoothstep(0.5, 0.0, d);
          float halo = smoothstep(0.5, 0.18, d);
          float a = (core * 0.9 + halo * 0.35) * vAlpha * uIntensity;
          vec3 c = mix(uTint, vec3(1.0), core * 0.6);
          gl_FragColor = vec4(c, a);
        }
      `,
    });
  }, [tint, radius, phase]);

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uPulse.value = lightTrace.intensity;
    matRef.current.uniforms.uIntensity.value = active ? 1.45 : 1.0;
  });

  return (
    <points position={position} geometry={geometry}>
      <primitive ref={matRef} object={material} attach="material" />
    </points>
  );
}
