'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Pavilion } from './Pavilion';
import { LightStrand } from './LightStrand';
import { LuminousGlobe } from './LuminousGlobe';

/**
 * Anchor 4 — HUB (Wichita Pilot Rise).
 *
 * One architecturally distinct pavilion (lantern archetype — tower with
 * prominent warm crown) rises from y = -3.5 to y = 0 across the
 * Anchor 4 window. Submerged the whole time — silhouette against the
 * brighter water above + caustics on its lantern crown.
 *
 * A LuminousGlobe sits above-right as the federation reference. A single
 * light strand connects pavilion lantern → globe, sealing the
 * "one pilot belongs to the whole" idea.
 *
 * Reveal window: p ∈ [0.45 .. 0.66]
 */

const HUB_Z = -84;
const RISE_FROM = -3.5;
const RISE_TO = 0;

export function Anchor4Hub() {
  const pavilionRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);
  const strandRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? (window as any).__driftProgress : 0) ?? 0;
    const local = Math.max(0, Math.min(1, (p - 0.45) / 0.21));

    if (pavilionRef.current) {
      // rise
      const y = THREE.MathUtils.lerp(RISE_FROM, RISE_TO, easeOutCubic(local));
      pavilionRef.current.position.y = y;
      // scale assemble
      const s = Math.max(0.001, Math.min(1.0, local * 1.4));
      pavilionRef.current.scale.setScalar(s);
      // subtle breath
      const breathe = 1 + Math.sin(t * 0.4) * 0.006;
      pavilionRef.current.scale.multiplyScalar(breathe);
    }

    if (dustRef.current) {
      const pos = dustRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] += 0.012;
        if (arr[i] > 10) arr[i] = -3;
      }
      pos.needsUpdate = true;
      (dustRef.current.material as THREE.PointsMaterial).opacity = 0.18 + local * 0.4;
    }

    if (strandRef.current) {
      const mat = (strandRef.current.children[0] as any)?.material as THREE.LineBasicMaterial | undefined;
      if (mat) {
        const f = Math.max(0, Math.min(1, (local - 0.6) * 2.5));
        mat.opacity = f * 0.55 * (0.85 + Math.sin(t * 0.5) * 0.15);
      }
    }
  });

  // photon dust column
  const dustGeom = (() => {
    const N = 1400;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = Math.random() * 2.0;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3 + 0] = Math.cos(a) * r;
      pos[i * 3 + 1] = -3 + Math.random() * 13;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  })();

  return (
    <group position={[0, 0, HUB_Z]}>
      {/* photon dust column drifting upward */}
      <points ref={dustRef} geometry={dustGeom}>
        <pointsMaterial
          size={0.04}
          color="#cfe8ff"
          transparent
          opacity={0.0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
          toneMapped={false}
        />
      </points>

      {/* the lantern pavilion — Wichita pilot */}
      <group ref={pavilionRef}>
        <Pavilion archetype="lantern" scale={1.6} glow={1.0} />
      </group>

      {/* federation globe — sits above-right, foreshadowing the federation */}
      <group position={[7.5, 4.5, -3]}>
        <LuminousGlobe radius={1.6} opacity={0.42} />
      </group>

      {/* single light strand: lantern crown → globe */}
      <group ref={strandRef}>
        <LightStrand
          from={[0, 2.6, 0]}
          to={[7.5, 4.5, -3]}
          arc={0.22}
          color="#FFE8B8"
          opacity={0}
        />
      </group>
    </group>
  );
}

function easeOutCubic(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
