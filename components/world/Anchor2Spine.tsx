'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Anchor 2 — OPERATING SPINE (rebuilt for v0.13).
 *
 * Coherent corridor, NOT a ring tunnel.
 *
 * Geometry:
 *   • Spine filament — single glowing vertical line along corridor axis
 *   • 12 thin luminous corridor ribs — top-half arches receding into Z
 *     (open arches, NOT closed rings)
 *   • 6 zone stations — small floating glass plinths arranged 4-up / 2-down
 *     along the filament, each with a zone label etched on its face
 *
 * Ignition: stations light in order as scroll passes each one.
 * Filament always glows softly. Ribs ignite progressively as camera approaches.
 *
 * Anchor 2 band runs roughly p ∈ [0.18 .. 0.34] of total scroll.
 */

const RIB_COUNT = 12;
const SPINE_LENGTH = 60;
const SPINE_START_Z = -18;

type ZoneSpec = {
  label: string;
  /** Z along the corridor (relative to spine start) */
  z: number;
  /** Horizontal offset from axis */
  x: number;
  /** Vertical offset (4-up = positive, 2-down = negative) */
  y: number;
};

const ZONES: ZoneSpec[] = [
  // 4-up
  { label: 'ENTRY',       z: -6,  x: -2.2, y:  1.4 },
  { label: 'WELLNESS',    z: -16, x:  2.2, y:  1.4 },
  { label: 'COMMUNITY',   z: -26, x: -2.2, y:  1.4 },
  { label: 'EDUTAINMENT', z: -36, x:  2.2, y:  1.4 },
  // 2-down
  { label: 'ECONOMIC',    z: -44, x: -1.8, y: -1.2 },
  { label: 'MOBILITY',    z: -52, x:  1.8, y: -1.2 },
];

export function Anchor2Spine() {
  const filamentRef = useRef<THREE.Mesh>(null);
  const ribsRef = useRef<THREE.Group>(null);
  const stationsRef = useRef<THREE.Group>(null);

  const ribs = useMemo(() => {
    const arr: { z: number; radius: number }[] = [];
    for (let i = 0; i < RIB_COUNT; i++) {
      arr.push({
        z: -(i / (RIB_COUNT - 1)) * SPINE_LENGTH,
        radius: 1.85 + Math.sin(i * 0.7) * 0.06,
      });
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? window.__driftProgress : 0) ?? 0;

    // Anchor 2 progress local to band [0.18..0.34]
    const local = Math.max(0, Math.min(1, (p - 0.18) / 0.16));

    // Filament base glow with breathing
    if (filamentRef.current) {
      const mat = filamentRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.3 + Math.sin(t * 0.6) * 0.05 + local * 0.2;
    }

    // Ribs ignite progressively
    if (ribsRef.current) {
      ribsRef.current.children.forEach((rib, i) => {
        const ringP = i / (RIB_COUNT - 1);
        const ignition = Math.max(0, Math.min(1, (local - ringP + 0.15) * 3));
        const mesh = rib as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.08 + ignition * 0.35;
        const breath = 1 + Math.sin(t * 0.4 + i * 0.3) * 0.008;
        mesh.scale.setScalar(breath);
      });
    }

    // Stations ignite as camera passes each Z position
    if (stationsRef.current) {
      stationsRef.current.children.forEach((station, i) => {
        const zone = ZONES[i]!;
        // Each station ignites when the local progress's Z position passes it
        const stationP = -zone.z / SPINE_LENGTH; // 0..1 along corridor
        const ignition = Math.max(0, Math.min(1, (local - stationP + 0.2) * 4));

        station.traverse((node) => {
          const m = (node as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
          if (m && 'emissiveIntensity' in m) {
            m.emissiveIntensity = 0.4 + ignition * 1.6;
          }
        });

        // Subtle breathing
        const breath = 1 + Math.sin(t * 0.7 + i * 0.9) * 0.02;
        station.scale.setScalar(breath);
      });
    }
  });

  return (
    <group position={[0, 0, SPINE_START_Z]}>
      {/* Spine filament — single glowing vertical axis along the corridor */}
      <mesh ref={filamentRef} position={[0, 0, -SPINE_LENGTH / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, SPINE_LENGTH, 12]} />
        <meshBasicMaterial
          color="#cfe8ff"
          transparent
          opacity={0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Corridor ribs — top-half arches (NOT closed rings) */}
      <group ref={ribsRef}>
        {ribs.map((r, i) => (
          <mesh
            key={i}
            position={[0, 0.4, r.z]}
            rotation={[0, 0, 0]}
          >
            <torusGeometry args={[r.radius, 0.008, 6, 48, Math.PI]} />
            <meshBasicMaterial
              color="#9fb5ff"
              transparent
              opacity={0.08}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* 6 zone stations as architectural moments */}
      <group ref={stationsRef}>
        {ZONES.map((zone, i) => (
          <ZoneStation key={i} zone={zone} />
        ))}
      </group>
    </group>
  );
}

function ZoneStation({ zone }: { zone: ZoneSpec }) {
  return (
    <group position={[zone.x, zone.y, zone.z]} userData={{ label: zone.label }}>
      {/* Glass plinth — small floating panel */}
      <mesh>
        <boxGeometry args={[1.4, 0.55, 0.05]} />
        <meshStandardMaterial
          color="#c4d8e8"
          emissive="#5EC4FF"
          emissiveIntensity={0.4}
          roughness={0.18}
          metalness={0.65}
          transparent
          opacity={0.55}
        />
      </mesh>
      {/* Photon halo behind plinth */}
      <mesh position={[0, 0, -0.04]}>
        <planeGeometry args={[2.2, 1.1]} />
        <meshBasicMaterial
          color="#9FE4FF"
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Small photon focal point at center */}
      <mesh position={[0, 0, 0.04]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color="#cfe8ff"
          emissive="#9FE4FF"
          emissiveIntensity={1.4}
          roughness={0.15}
          metalness={0.7}
        />
      </mesh>
    </group>
  );
}
