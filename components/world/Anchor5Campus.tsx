'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Pavilion, type PavilionArchetype } from './Pavilion';
import { LightStrand } from './LightStrand';
import { LuminousGlobe } from './LuminousGlobe';

/**
 * Anchor 5 — CAMPUS (Federation of Pavilions).
 *
 * The Wichita pilot pattern repeated as a federation. Eight architecturally
 * distinct pavilions surround a center anchor (the LuminousGlobe). Each
 * pavilion connects to the globe with a light strand.
 *
 * Reveal: p ∈ [0.66 .. 0.86] — pavilions assemble in spiral order, light
 * strands fade in last.
 *
 * Submerged the entire time. Pavilions read because of warm window emission
 * + caustic dapple from the water surface above.
 */

const CAMPUS_Z = -104;
const RADIUS = 9.2;
const CENTER_Y_GLOBE = 4.5;

// 8 surrounding pavilions + 1 ring at center underfoot. Hub (lantern) is
// shown in Anchor 4. Here the federation rotates around the globe.
const POSITIONS: { archetype: PavilionArchetype; angle: number; scale: number }[] = [
  { archetype: 'dome',         angle:   0, scale: 1.05 },
  { archetype: 'cylinder',     angle:  45, scale: 1.00 },
  { archetype: 'rectilinear',  angle:  90, scale: 1.10 },
  { archetype: 'foldedRoof',   angle: 135, scale: 0.95 },
  { archetype: 'hexagonal',    angle: 180, scale: 1.05 },
  { archetype: 'arched',       angle: 225, scale: 1.00 },
  { archetype: 'stepped',      angle: 270, scale: 1.08 },
  { archetype: 'ring',         angle: 315, scale: 0.95 },
];

export function Anchor5Campus() {
  const groupRef = useRef<THREE.Group>(null);
  const strandGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? (window as any).__driftProgress : 0) ?? 0;

    // pavilion reveal
    const local = Math.max(0, Math.min(1, (p - 0.66) / 0.20));
    if (groupRef.current) {
      groupRef.current.children.forEach((pav, i) => {
        // staggered reveal in order
        const ord = i / POSITIONS.length;
        const reveal = Math.max(0, Math.min(1, (local - ord * 0.45) * 2.2));
        const breathe = 1 + Math.sin(t * 0.35 + i * 0.7) * 0.008;
        const base = POSITIONS[i].scale;
        pav.scale.setScalar(base * reveal * breathe);
        pav.visible = reveal > 0.001;
      });
    }

    // strands fade in last
    const strandFade = Math.max(0, Math.min(1, (local - 0.55) * 2.5));
    if (strandGroupRef.current) {
      strandGroupRef.current.children.forEach((line) => {
        const mat = (line as any).material as THREE.LineBasicMaterial | undefined;
        if (mat) {
          mat.opacity = strandFade * 0.42 * (0.85 + Math.sin(t * 0.5) * 0.15);
        }
      });
    }
  });

  return (
    <group position={[0, 0, CAMPUS_Z]}>
      {/* center globe — federation anchor */}
      <LuminousGlobe
        position={[0, CENTER_Y_GLOBE, 0]}
        radius={1.8}
        opacity={0.5}
      />

      {/* surrounding pavilions */}
      <group ref={groupRef}>
        {POSITIONS.map((p, i) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * RADIUS;
          const z = Math.sin(rad) * RADIUS;
          return (
            <Pavilion
              key={i}
              archetype={p.archetype}
              position={[x, 0, z]}
              scale={p.scale}
              glow={0.85}
            />
          );
        })}
      </group>

      {/* light strands from each pavilion to globe */}
      <group ref={strandGroupRef}>
        {POSITIONS.map((p, i) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * RADIUS;
          const z = Math.sin(rad) * RADIUS;
          return (
            <LightStrand
              key={i}
              from={[x, 0.4, z]}
              to={[0, CENTER_Y_GLOBE, 0]}
              arc={0.18}
              color="#9FE4FF"
              opacity={0}
            />
          );
        })}
      </group>
    </group>
  );
}
