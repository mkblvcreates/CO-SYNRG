/**
 * COHESION SYNERGY v0.16 — 9 Orbs (canonical, WEL9-anchored)
 *
 * 9 orbs is a hard constraint. Arranged as a slow halo around the
 * arrival vista. Pure additive glow on small spheres — no spectacle,
 * no "neon"; quiet field of presence.
 */
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const HUES = [
  '#9fd5cc', '#cfb87a', '#b8a4d8',
  '#e8c98b', '#7fc8b5', '#dcd6c4',
  '#a9c8d5', '#c9b890', '#aeb4d0',
];

export function NineOrbs() {
  const groupRef = useRef<THREE.Group>(null!);
  const positions = useMemo(() => {
    const out: Array<[number, number, number]> = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      out.push([Math.cos(a) * 2.6, 1.4 + Math.sin(a * 1.3) * 0.18, Math.sin(a) * 2.6]);
    }
    return out;
  }, []);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    }
  });
  return (
    <group ref={groupRef}>
      {positions.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.085, 24, 24]} />
          <meshBasicMaterial color={HUES[i]} transparent opacity={0.85} />
        </mesh>
      ))}
      {/* faint binding circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.38, 0]}>
        <ringGeometry args={[2.55, 2.58, 64]} />
        <meshBasicMaterial color={'#7fb3aa'} transparent opacity={0.22} />
      </mesh>
    </group>
  );
}
