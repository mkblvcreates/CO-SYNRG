/**
 * COHESION SYNERGY v0.16 — Anchors
 *
 * Subtle 3D markers placed at each scene perspective. Pure environment —
 * the WorldCard text panels are DOM overlays driven by Zustand state.
 * Anchors are quiet glass discs + glow edges (skills study: institutional
 * gravity within spatial UI — no spectacle).
 */
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scenePerspectives } from '@/lib/v16/perspectives';

function AnchorDisc({
  position,
  hue,
  index,
}: {
  position: [number, number, number];
  hue: string;
  index: number;
}) {
  const ringRef = useRef<THREE.Mesh>(null!);
  const coreRef = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.05 + index;
    }
    if (coreRef.current) {
      const s = 1 + Math.sin(t * 0.8 + index) * 0.04;
      coreRef.current.scale.setScalar(s);
    }
  });
  return (
    <group position={position}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.46, 64]} />
        <meshBasicMaterial color={hue} transparent opacity={0.55} />
      </mesh>
      <mesh ref={coreRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.36, 48]} />
        <meshBasicMaterial color={hue} transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

const ZONE_HUES: Record<string, string> = {
  arrival: '#9fd5cc',
  spine: '#cfb87a',
  cohesion: '#b8a4d8',
  hub: '#e8c98b',
  campus: '#7fc8b5',
  onramp: '#dcd6c4',
};

export function Anchors() {
  // Place anchors in a loose arc around the scene origin so the camera
  // catches different ones as it traverses perspectives.
  const placements = useMemo(() => {
    return scenePerspectives.map((p, i) => {
      const angle = (i / scenePerspectives.length) * Math.PI * 2;
      const r = 4.5;
      return {
        id: p.id,
        zone: p.zone,
        position: [Math.cos(angle) * r, 0.04, Math.sin(angle) * r] as [number, number, number],
      };
    });
  }, []);
  return (
    <group>
      {placements.map((a, i) => (
        <AnchorDisc
          key={a.id}
          position={a.position}
          hue={ZONE_HUES[a.zone] || '#9fd5cc'}
          index={i}
        />
      ))}
    </group>
  );
}
