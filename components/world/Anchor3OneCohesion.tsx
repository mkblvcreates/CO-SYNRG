'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PhotonOrb } from '@/components/three/PhotonOrb';

/**
 * Anchor 3 — ONE COHESION (Wellness + Civic Cohesion human/civic layer).
 *
 * 8 cohesion pillars arranged as glass plinths in a wide horseshoe arc opening
 * toward the camera. Each plinth carries one WEL9 glyph as a small photon
 * plate in front of it. The arc opens at z = -52 (per spec).
 *
 * Reveal: pillars fade in as scroll passes p ∈ [0.34..0.50].
 */

const PILLARS = [
  { glyph: '/glyphs/01-crown.png',       label: 'PEOPLE FIRST' },
  { glyph: '/glyphs/08-synergy.png',     label: 'CIVIC INNOVATION' },
  { glyph: '/glyphs/07-wholeness.png',   label: 'REGENERATIVE SYSTEMS' },
  { glyph: '/glyphs/04-emergence.png',   label: 'EVIDENCE + IMPACT' },
  { glyph: '/glyphs/03-belonging.png',   label: 'CONTINUUM OF CARE' },
  { glyph: '/glyphs/02-origin.png',      label: 'WORKFORCE LOCAL-FIRST' },
  { glyph: '/glyphs/05-return.png',      label: 'CULTURAL CIRCULATION' },
  { glyph: '/glyphs/06-blessings.png',   label: 'SML.PLNT AGRICULTURE' },
];

const ARC_RADIUS = 7.5;
const ARC_CENTER_Z = -55;

export function Anchor3OneCohesion() {
  const groupRef = useRef<THREE.Group>(null);

  const positions = useMemo(() => {
    return PILLARS.map((_, i) => {
      // Spread across a 140° arc opening forward (toward +Z = camera)
      const totalSpread = Math.PI * 0.78;
      const a = -Math.PI / 2 - totalSpread / 2 + (i / (PILLARS.length - 1)) * totalSpread;
      const x = Math.sin(a) * ARC_RADIUS;
      const z = ARC_CENTER_Z + Math.cos(a) * ARC_RADIUS * 0.6;
      const y = 0.4 + Math.sin(i * 1.3) * 0.18;
      return { x, y, z };
    });
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? window.__driftProgress : 0) ?? 0;
    const local = Math.max(0, Math.min(1, (p - 0.34) / 0.16));

    groupRef.current.children.forEach((child, i) => {
      // Stagger reveal across the 8 pillars
      const pillarP = i / (PILLARS.length - 1);
      const reveal = Math.max(0, Math.min(1, (local - pillarP * 0.4) * 2));
      const breathe = 1 + Math.sin(t * 0.5 + i * 0.7) * 0.012;
      child.scale.setScalar(reveal * breathe);
    });
  });

  return (
    <group ref={groupRef}>
      {positions.map((pos, i) => (
        <CohesionPillar key={i} position={pos} glyph={PILLARS[i].glyph} index={i} />
      ))}
    </group>
  );
}

function CohesionPillar({
  position,
  glyph,
  index,
}: {
  position: { x: number; y: number; z: number };
  glyph: string;
  index: number;
}) {
  return (
    <group position={[position.x, position.y, position.z]}>
      {/* Frosted glass plinth */}
      <mesh>
        <boxGeometry args={[1.1, 1.6, 0.05]} />
        <meshStandardMaterial
          color="#b6cfe2"
          emissive="#3d8ab5"
          emissiveIntensity={0.4}
          roughness={0.22}
          metalness={0.58}
          transparent
          opacity={0.42}
        />
      </mesh>
      {/* Photon glow plane behind plinth */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[1.6, 2.2]} />
        <meshBasicMaterial
          color="#9FE4FF"
          transparent
          opacity={0.10}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Glyph as small photon plate in front of plinth */}
      <PhotonOrb
        position={[0, 0.18, 0.18]}
        scale={0.32}
        glowColor="#9FE4FF"
        coreColor="#5EC4FF"
        glyphUrl={glyph}
        glyphTint="#E7F6FF"
        glyphSize={0.95}
        pointCount={1600}
        seed={index * 11.7}
        breathHz={0.3}
      />
    </group>
  );
}
