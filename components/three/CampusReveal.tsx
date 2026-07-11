'use client';

import React, { Suspense, useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

/**
 * GLBErrorBoundary — contains any failure in loading the campus GLB
 * (network 404, parse error, decoder unavailable) so the whole Three
 * world doesn't tear down. The Act II reveal silently falls back to
 * the orbs + water + caustics if the model can't load.
 */
class GLBErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err: unknown) {
    if (typeof console !== 'undefined') console.warn('[CampusReveal] GLB load failed, falling back silently:', err);
  }
  render() { return this.state.hasError ? null : this.props.children; }
}

/**
 * CampusReveal — the Act II climax.
 *
 * The micro-campus GLB rises from below as the camera tilts down. The CO
 * mark fracture is choreographed externally (CoMark3D handle) and the
 * pieces reassemble above the building as a crown.
 *
 * Reveal progress 0..1:
 *   0.00 → building hidden far below
 *   0.30 → building begins rising, scaling from 0.3 to 1
 *   0.60 → building at full scale, slight rotation
 *   1.00 → building settled, drag-orbit unlocked (handled at parent level)
 *
 * The model is lazy-loaded (Suspense) so it only costs bandwidth when
 * within range of the climax.
 */

const CAMPUS_URL = '/models/cohesion-microcampus.glb';

export interface CampusRevealHandle {
  setRevealProgress: (t: number) => void;
}

interface Props {
  /** World position where the campus settles when reveal = 1 */
  settlePosition?: [number, number, number];
}

export const CampusReveal = forwardRef<CampusRevealHandle, Props>(function CampusReveal(
  { settlePosition = [0, -0.4, 0] },
  ref,
) {
  const reveal = useRef(0);
  useImperativeHandle(ref, () => ({
    setRevealProgress: (t: number) => { reveal.current = THREE.MathUtils.clamp(t, 0, 1); },
  }), []);

  return (
    <GLBErrorBoundary>
      <Suspense fallback={null}>
        <CampusContent settlePosition={settlePosition} revealRef={reveal} />
      </Suspense>
    </GLBErrorBoundary>
  );
});

function CampusContent({
  settlePosition,
  revealRef,
}: {
  settlePosition: [number, number, number];
  revealRef: React.MutableRefObject<number>;
}) {
  const ref = useRef<THREE.Group>(null);
  const gltf = useGLTF(CAMPUS_URL);
  const sceneClone = useRef<THREE.Group | null>(null);

  useEffect(() => {
    // Clone once so we don't mutate the cached GLTF scene
    sceneClone.current = gltf.scene.clone(true);

    // Apply premium chrome / brushed metal materials to building skin where
    // we encounter unsigned mesh standards — keeps it in the same world as
    // the CO mark.
    // v0.10 — upgrade campus skin materials to MeshPhysicalMaterial with
    // transmission / clearcoat / IOR so the crown shards refract light through
    // the world as part of the volumetric scene rather than as a flat skin.
    sceneClone.current.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.Material;
        if (mat instanceof THREE.MeshStandardMaterial) {
          // Replace with a physical material carrying the original look,
          // plus the transmission/clearcoat/IOR/anisotropy upgrade.
          const physical = new THREE.MeshPhysicalMaterial({
            color: mat.color.clone(),
            map: mat.map ?? null,
            normalMap: mat.normalMap ?? null,
            roughnessMap: mat.roughnessMap ?? null,
            metalnessMap: mat.metalnessMap ?? null,
            roughness: Math.min(mat.roughness ?? 0.45, 0.42),
            metalness: Math.max(mat.metalness ?? 0.35, 0.4),
            envMapIntensity: 1.6,
            transmission: 0.18,
            thickness: 0.45,
            ior: 1.45,
            clearcoat: 1.0,
            clearcoatRoughness: 0.12,
            anisotropy: 0.3,
            sheen: 0.25,
            sheenColor: new THREE.Color('#C8D6F0'),
          });
          mesh.material = physical;
          mat.dispose();
        }
      }
    });
  }, [gltf]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const r = revealRef.current;

    // Reveal curve: from deep below (-6) to settle, scaling 0 → 1
    const ease = r * r * (3 - 2 * r);
    const y = THREE.MathUtils.lerp(-6, settlePosition[1], ease);
    const s = THREE.MathUtils.lerp(0.001, 1, ease);

    ref.current.position.x = settlePosition[0];
    ref.current.position.y = y;
    ref.current.position.z = settlePosition[2];
    ref.current.scale.setScalar(s);

    // Slow cinematic rotation once revealed
    ref.current.rotation.y = ease * Math.PI * 0.25 + t * 0.04 * ease;
  });

  if (!sceneClone.current) return null;

  return (
    <group ref={ref}>
      <primitive object={sceneClone.current} />
    </group>
  );
}

// Preload at module load — the GLB is the climax asset and worth warming.
// Wrapped in try so a missing file at module-eval doesn't fatal the import.
if (typeof window !== 'undefined') {
  try { useGLTF.preload(CAMPUS_URL); } catch { /* swallow — ErrorBoundary handles render-time failure */ }
}
