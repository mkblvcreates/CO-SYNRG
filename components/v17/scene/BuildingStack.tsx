/**
 * COHESION SYNERGY — Proof Architecture: Building Stack (stylized proxy)
 *
 * A parametric stand-in for the R&D micro-campus building — six stacked
 * floor slabs (B2 deep lab up to L4 innovation residency) sized from the
 * partner deck's level-orientation data, capped with a wireframe dome
 * echoing the rooftop geodesic in the deck renders. Not an architectural
 * model — a White System proxy: paper-white slabs, graphite hairline
 * edges, indigo highlight on whichever level the camera is currently
 * visiting.
 *
 * Slabs rise into place bottom-up as the intro's proof-* progress range
 * sweeps by (see lib/v17/buildingLevels.ts's revealForLevel) — read
 * imperatively in useFrame rather than via a subscribed selector, so the
 * continuous per-frame reveal doesn't force a React re-render every tick
 * (same idiom CameraRig uses for `progress` itself).
 */
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Edges } from '@react-three/drei';
import { useWorld } from '@/lib/v16/store';
import {
  BUILDING_LEVELS,
  BUILDING_ORIGIN,
  levelCenters,
  DOME_STOP_INDEX,
  activeLevelIndexForProgress,
  revealForLevel,
} from '@/lib/v17/buildingLevels';

const INK = '#1E1E1E';
const INDIGO = '#0333FF';
const SLAB = '#F4F3F7';

function Slab({
  index,
  restCenterY,
  active,
}: {
  index: number;
  restCenterY: number;
  active: boolean;
}) {
  const lvl = BUILDING_LEVELS[index];
  const meshRef = useRef<THREE.Mesh>(null!);
  const matRef = useRef<THREE.MeshStandardMaterial>(null!);
  const w = lvl.footprint * 2;

  useFrame(() => {
    const s = Math.max(0.001, revealForLevel(index, useWorld.getState().progress));
    if (meshRef.current) {
      // Hide outright until the reveal starts — Edges line segments don't
      // fade with the slab material's opacity, so a "0%-revealed" slab
      // would otherwise leave its flattened wireframe outline hanging in
      // the air.
      meshRef.current.visible = s > 0.02;
      meshRef.current.scale.y = s;
      meshRef.current.position.y = restCenterY - (lvl.height / 2) * (1 - s);
    }
    if (matRef.current) {
      matRef.current.opacity = s * (active ? 0.96 : 0.9);
    }
  });

  return (
    <mesh ref={meshRef} position={[0, restCenterY, 0]}>
      <boxGeometry args={[w, lvl.height, w]} />
      <meshStandardMaterial
        ref={matRef}
        color={SLAB}
        roughness={0.85}
        metalness={0.02}
        transparent
        opacity={0}
      />
      <Edges color={active ? INDIGO : INK} threshold={15} lineWidth={active ? 1.6 : 1} />
    </mesh>
  );
}

export function BuildingStack() {
  // Selector output (a small integer|null) only changes at level
  // boundaries, so this re-renders on beat crossings, not every frame of
  // the progress sweep — same idiom CameraRig avoids by reading
  // useWorld.getState() directly, just via Zustand's equality check instead.
  const activeLevelIndex = useWorld((s) => activeLevelIndexForProgress(s.progress));
  const centers = useMemo(() => levelCenters(), []);
  const topIndex = BUILDING_LEVELS.length - 1;
  const domeY = centers[topIndex] + BUILDING_LEVELS[topIndex].height / 2;
  const domeRadius = BUILDING_LEVELS[topIndex].footprint * 0.7;
  const domeMatRef = useRef<THREE.MeshBasicMaterial>(null!);
  const domeMeshRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    // The geodome is the architecture's final, topmost level — its own
    // assembly beat one stop past L4 (DOME_STOP_INDEX), so the canopy
    // rises only after every floor slab has landed, capping the stack.
    const s = Math.max(0.001, revealForLevel(DOME_STOP_INDEX, useWorld.getState().progress));
    if (domeMatRef.current) domeMatRef.current.opacity = s * 0.35;
    if (domeMeshRef.current) {
      domeMeshRef.current.visible = s > 0.02;
      domeMeshRef.current.scale.setScalar(0.85 + s * 0.15);
    }
  });

  return (
    <group position={BUILDING_ORIGIN}>
      {BUILDING_LEVELS.map((lvl, i) => (
        <Slab
          key={lvl.id}
          index={i}
          restCenterY={centers[i] - BUILDING_ORIGIN[1]}
          active={activeLevelIndex === i}
        />
      ))}

      {/* Rooftop dome accent — echoes the geodesic dome in the deck renders,
          simple wireframe hemisphere rather than a triangulated geodesic. */}
      <mesh ref={domeMeshRef} position={[0, domeY - BUILDING_ORIGIN[1], 0]}>
        <sphereGeometry args={[domeRadius, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial ref={domeMatRef} color={INK} wireframe transparent opacity={0} />
      </mesh>

      {/* Grade plinth — thin graphite hairline ring at the base, matching
          the binding-circle language used under the sigil ring. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01 - BUILDING_ORIGIN[1], 0]}>
        <ringGeometry args={[BUILDING_LEVELS[0].footprint * 1.35, BUILDING_LEVELS[0].footprint * 1.38, 64]} />
        <meshBasicMaterial color={INK} transparent opacity={0.16} />
      </mesh>
    </group>
  );
}
