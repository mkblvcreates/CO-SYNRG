'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface OrbConfig {
  /** Center of orbital system — defaults to the CO mark position underwater. */
  center?: [number, number, number];
  /** Elliptical orbit semi-major (a) and semi-minor (b) radii in units. */
  radiusA: number;
  radiusB: number;
  /** Full revolution period in seconds. */
  period: number;
  /** Orbital plane inclination in radians (tilt around X axis). */
  inclination: number;
  /** Rotation of orbital plane around Y axis (longitude of ascending node). */
  rotationY: number;
  /** Phase offset in radians (where the orb sits at t=0). */
  phase: number;
  /** Breathing phase offset in seconds (stagger across orbs). */
  breathOffset: number;
  /** Tint of the orb cluster. */
  tint: 'ivory' | 'indigo';
  particleCount?: number;
}

function generateCluster(count: number, radius: number) {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (Math.sqrt(-2 * Math.log(Math.max(Math.random(), 0.001))) * 0.45 + Math.random() * 0.22);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = r * Math.cos(phi);
  }
  return arr;
}

/**
 * Smooth bezier ease — matches GSAP CustomEase "M0,0 C0.2,0.0 0.05,1.0 1,1"
 * approximated for use inside the breathing curve.
 */
function smoothBezier(t: number) {
  // 4-inhale / 6-exhale asymmetry across a 10s breath cycle
  const phase = ((t % 10) + 10) % 10;
  if (phase < 4) {
    const x = phase / 4;
    return x * x * (3 - 2 * x); // smoothstep inhale
  }
  const x = (phase - 4) / 6;
  return 1 - x * x * (3 - 2 * x); // smoothstep exhale
}

/**
 * easeInOutSine applied to a 0..1 phase fraction — gives orbital advance the
 * gliding-through-viscous-medium feel (decelerates near apoapsis/periapsis).
 * Returns a remapped 0..1 that's then multiplied by 2π for orbital angle.
 *
 * NB: we apply this on the *fractional* part of the orbital revolution so the
 * orb still completes one full revolution per period, just with non-uniform
 * angular velocity within each revolution. This is what produces the PS2-boot
 * swirl character — coherent ring motion that breathes through the rotation.
 */
function easeInOutSine01(x: number) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function OrbIntelligence({
  center = [0, -0.4, -1.3],
  radiusA,
  radiusB,
  period,
  inclination,
  rotationY,
  phase = 0,
  breathOffset = 0,
  tint = 'ivory',
  particleCount = 1200,
}: OrbConfig) {
  const ref = useRef<THREE.Points>(null);
  // 1.4× scale per polish brief — inflate base cluster radius from 0.45 → 0.63
  const positions = useMemo(() => generateCluster(particleCount, 0.63), [particleCount]);
  const color = tint === 'indigo' ? '#5366FF' : '#E8E8EC';
  const baseOpacity = tint === 'indigo' ? 1.0 : 0.9;

  // Pre-compute orbital plane basis vectors
  const basis = useMemo(() => {
    const u = new THREE.Vector3(1, 0, 0);
    const v = new THREE.Vector3(0, 0, 1);
    const incQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), inclination);
    const rotQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);
    u.applyQuaternion(incQ).applyQuaternion(rotQ);
    v.applyQuaternion(incQ).applyQuaternion(rotQ);
    return { u, v };
  }, [inclination, rotationY]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;

    // Eased orbital phase — completes one full revolution per `period` seconds,
    // but with easeInOutSine pacing within each revolution.
    const rev = (t / period) % 1;
    const eased = easeInOutSine01(rev);
    const angle = eased * Math.PI * 2 + phase;

    const cx = Math.cos(angle) * radiusA;
    const cy = Math.sin(angle) * radiusB;

    ref.current.position.x = center[0] + basis.u.x * cx + basis.v.x * cy;
    ref.current.position.y = center[1] + basis.u.y * cx + basis.v.y * cy;
    ref.current.position.z = center[2] + basis.u.z * cx + basis.v.z * cy;

    // Breathing 10s cycle with 4-inhale/6-exhale and per-orb stagger — 1.4× base scale
    const b = smoothBezier(t + breathOffset);
    const breath = (0.92 + b * 0.16) * 1.4;
    ref.current.scale.setScalar(breath);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={baseOpacity}
        color={color}
      />
    </points>
  );
}

/**
 * 9 orbital paths around the CO mark — ancient-futurism, coherent-ring motion.
 *
 * PRIMARY RING (6 orbs): shared near-horizontal plane (≤8° inclination),
 *   shared radius 2.4, shared period 38s, evenly spaced 60° apart.
 *   Moves as a coherent ring — PS2-boot swirl projected to a 2063 cinematic.
 *   Indigo orbs at positions 0 and 3 (opposite each other on the ring).
 *
 * SECONDARY RING (3 orbs): perpendicular vertical plane (78° inclination),
 *   radius 2.8, period 62s, evenly spaced 120° apart. Crosses primary at two
 *   intersection points → real 3D depth, the "ancient" feel.
 *
 * Breathing offsets staggered 110ms apart across all 9.
 */
const DEG = Math.PI / 180;
const PRIMARY_INCL = 8 * DEG;
const PRIMARY_PERIOD = 38;
const PRIMARY_RADIUS = 2.4;

const SECONDARY_INCL = 78 * DEG;
const SECONDARY_PERIOD = 62;
const SECONDARY_RADIUS = 2.8;

export const ORB_CONFIGS: OrbConfig[] = [
  // Primary ring — 6 orbs, 60° apart
  { radiusA: PRIMARY_RADIUS, radiusB: PRIMARY_RADIUS, period: PRIMARY_PERIOD, inclination: PRIMARY_INCL, rotationY: 0,            phase: 0 * 60 * DEG, breathOffset: 0.00, tint: 'indigo' },
  { radiusA: PRIMARY_RADIUS, radiusB: PRIMARY_RADIUS, period: PRIMARY_PERIOD, inclination: PRIMARY_INCL, rotationY: 0,            phase: 1 * 60 * DEG, breathOffset: 0.11, tint: 'ivory'  },
  { radiusA: PRIMARY_RADIUS, radiusB: PRIMARY_RADIUS, period: PRIMARY_PERIOD, inclination: PRIMARY_INCL, rotationY: 0,            phase: 2 * 60 * DEG, breathOffset: 0.22, tint: 'ivory'  },
  { radiusA: PRIMARY_RADIUS, radiusB: PRIMARY_RADIUS, period: PRIMARY_PERIOD, inclination: PRIMARY_INCL, rotationY: 0,            phase: 3 * 60 * DEG, breathOffset: 0.33, tint: 'indigo' },
  { radiusA: PRIMARY_RADIUS, radiusB: PRIMARY_RADIUS, period: PRIMARY_PERIOD, inclination: PRIMARY_INCL, rotationY: 0,            phase: 4 * 60 * DEG, breathOffset: 0.44, tint: 'ivory'  },
  { radiusA: PRIMARY_RADIUS, radiusB: PRIMARY_RADIUS, period: PRIMARY_PERIOD, inclination: PRIMARY_INCL, rotationY: 0,            phase: 5 * 60 * DEG, breathOffset: 0.55, tint: 'ivory'  },

  // Secondary ring — 3 orbs, 120° apart, perpendicular vertical plane
  { radiusA: SECONDARY_RADIUS, radiusB: SECONDARY_RADIUS, period: SECONDARY_PERIOD, inclination: SECONDARY_INCL, rotationY: 0,    phase: 0 * 120 * DEG, breathOffset: 0.66, tint: 'ivory' },
  { radiusA: SECONDARY_RADIUS, radiusB: SECONDARY_RADIUS, period: SECONDARY_PERIOD, inclination: SECONDARY_INCL, rotationY: 0,    phase: 1 * 120 * DEG, breathOffset: 0.77, tint: 'ivory' },
  { radiusA: SECONDARY_RADIUS, radiusB: SECONDARY_RADIUS, period: SECONDARY_PERIOD, inclination: SECONDARY_INCL, rotationY: 0,    phase: 2 * 120 * DEG, breathOffset: 0.88, tint: 'ivory' },
];

/**
 * The primary-ring guide — a faint additive line tracing the orbital path.
 * Reads as an ancient marker etched in light, contributing to the discovery feel.
 */
export function OrbitRingGuide({
  center = [0, -0.4, -1.3] as [number, number, number],
  radius = PRIMARY_RADIUS,
  inclination = PRIMARY_INCL,
  segments = 256,
}: {
  center?: [number, number, number];
  radius?: number;
  inclination?: number;
  segments?: number;
}) {
  const geometry = useMemo(() => {
    const pts: number[] = [];
    const incQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), inclination);
    const u = new THREE.Vector3(1, 0, 0).applyQuaternion(incQ);
    const v = new THREE.Vector3(0, 0, 1).applyQuaternion(incQ);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const cx = Math.cos(a) * radius;
      const cy = Math.sin(a) * radius;
      pts.push(center[0] + u.x * cx + v.x * cy);
      pts.push(center[1] + u.y * cx + v.y * cy);
      pts.push(center[2] + u.z * cx + v.z * cy);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [center, radius, inclination, segments]);

  return (
    <line>
      <primitive object={geometry} attach="geometry" />
      <lineBasicMaterial
        color="#6E8AFF"
        transparent
        opacity={0.06}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </line>
  );
}
