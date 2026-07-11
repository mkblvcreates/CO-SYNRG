'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Anchor 6 — ON-RAMPS (Portal Gates).
 *
 * The final settle: three luminous portal rings standing in the deep field,
 * one for each on-ramp (Partnership · Diligence · Civic Map). The HTML CTA
 * pills float above the canvas in the overlay — these gates are their
 * spatial presence.
 *
 * Reveal: p ∈ [0.84 .. 1.0]. Camera settles at z≈-128 looking to -136.
 * Kept deliberately light: 3 torus rings + 3 inner glow discs + ground
 * pool. No per-frame allocations.
 */

const GATE_Z = -137;

const GATES: { x: number; y: number; scale: number; tint: string }[] = [
  { x: -4.6, y: 0.9, scale: 1.0, tint: '#7FB4FF' },
  { x: 0, y: 1.2, scale: 1.25, tint: '#9FE4FF' },
  { x: 4.6, y: 0.9, scale: 1.0, tint: '#B59CE6' },
];

export function Anchor6OnRamps() {
  const groupRef = useRef<THREE.Group>(null);
  const matRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const glowRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  const ringGeom = useMemo(() => new THREE.TorusGeometry(1.6, 0.035, 12, 72), []);
  const discGeom = useMemo(() => new THREE.CircleGeometry(1.55, 48), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p =
      (typeof window !== 'undefined' ? (window as any).__driftProgress : 0) ?? 0;
    const local = Math.max(0, Math.min(1, (p - 0.84) / 0.16));

    if (groupRef.current) {
      groupRef.current.visible = local > 0.001;
      groupRef.current.children.forEach((gate, i) => {
        const ord = i / GATES.length;
        const reveal = Math.max(0, Math.min(1, (local - ord * 0.3) * 2.4));
        const breathe = 1 + Math.sin(t * 0.5 + i * 2.1) * 0.01;
        gate.scale.setScalar(GATES[i].scale * reveal * breathe);
        gate.position.y = GATES[i].y + Math.sin(t * 0.4 + i * 1.7) * 0.06;
      });
    }
    matRefs.current.forEach((m, i) => {
      if (m) m.opacity = local * (0.85 + Math.sin(t * 0.9 + i) * 0.1);
    });
    glowRefs.current.forEach((m, i) => {
      if (m) m.opacity = local * (0.1 + Math.sin(t * 0.7 + i * 1.3) * 0.03);
    });
  });

  return (
    <group ref={groupRef}>
      {GATES.map((g, i) => (
        <group key={i} position={[g.x, g.y, GATE_Z]}>
          <mesh geometry={ringGeom}>
            <meshBasicMaterial
              ref={(m) => { matRefs.current[i] = m; }}
              color={g.tint}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh geometry={discGeom}>
            <meshBasicMaterial
              ref={(m) => { glowRefs.current[i] = m; }}
              color={g.tint}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
