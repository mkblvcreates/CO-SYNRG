'use client';

/**
 * CoMarkPBRGhost — v2 PBR ghost layer of the CO mark.
 *
 * Sits BEHIND the hero CoMark3D (SVG-extruded chrome) at a small Z offset.
 * Uses the cohesion-co-mark-v2.glb (a separately textured bake) so the
 * silhouette of the mark gets a soft volumetric "ghost" that catches the
 * environment light. Slow rotation + breathing scale lets it read as the
 * mark's halo/aura without competing with the foreground chrome seal.
 *
 * Wired only inside the worldRevealed gate so it doesn't pop in during
 * the SanctuaryDescent.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface Props {
  /** World position of the ghost mark — should match the hero CoMark3D */
  position?: [number, number, number];
  /** Base scale multiplier */
  scale?: number;
}

const GHOST_GLB = '/models/cohesion-co-mark-v2.glb';

export function CoMarkPBRGhost({ position = [0, -0.4, -1.3], scale = 1 }: Props) {
  const gltf = useGLTF(GHOST_GLB);
  const group = useRef<THREE.Group | null>(null);

  // Clone scene so the cached GLB material isn't mutated across instances.
  // Apply a soft translucent emissive material so the ghost reads as a
  // pearl-violet aura instead of as a second hard chrome mark.
  const sceneClone = useMemo(() => {
    const c = gltf.scene.clone(true);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C8D0F0'),
      metalness: 0.55,
      roughness: 0.35,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
      iridescence: 0.4,
      iridescenceIOR: 1.30,
      iridescenceThicknessRange: [220, 540],
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      emissive: new THREE.Color('#7E4FFF'),
      emissiveIntensity: 0.18,
      envMapIntensity: 1.0,
    });
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).material = mat;
        (obj as THREE.Mesh).castShadow = false;
        (obj as THREE.Mesh).receiveShadow = false;
      }
    });
    return c;
  }, [gltf.scene]);

  // Normalize the imported model to roughly unit-radius so the `scale` prop
  // matches what CoMark3D uses (its SVG extrusion is sized to ~4u wide).
  const fitTransform = useMemo(() => {
    const box = new THREE.Box3().setFromObject(sceneClone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    // Match CoMark3D hero width (~4u wide). The ghost reads slightly larger
    // than the chrome seal so it spills past the silhouette as a halo.
    const baseScale = 4.4 / maxDim;
    return { offset: center.clone().multiplyScalar(-1), unitScale: baseScale };
  }, [sceneClone]);

  // Slow rotation + breathing pulse so the ghost feels alive without
  // distracting from the foreground chrome.
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    // Slow Y-rotation (~one revolution per 24s)
    group.current.rotation.y = t * 0.26;
    // Subtle breathing scale around the configured base (5% amplitude)
    const breath = Math.sin(t * 0.65) * 0.5 + 0.5;
    const s = scale * (0.97 + 0.06 * breath);
    group.current.scale.setScalar(s);
  });

  return (
    <group ref={group} position={position} scale={scale} renderOrder={-1}>
      <primitive
        object={sceneClone}
        position={fitTransform.offset}
        scale={fitTransform.unitScale}
      />
    </group>
  );
}

// Preload so the GLB is hot when the world reveals
useGLTF.preload(GHOST_GLB);
