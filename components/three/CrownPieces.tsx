'use client';

/**
 * CrownPieces — v2 GLB CO mark instances forming a slow constellation
 * crown above the campus at Act II climax.
 *
 * Uses cohesion-co-mark-v2.glb (PBR bake) — six small instances arranged
 * in a horizontal arc above the campus model. Each piece tumbles on a
 * unique axis with a small bob and a slow orbit drift. Fades in with
 * `revealProgress` so it materializes only during the climax descent.
 *
 * Reads as "the ecosystem above the deploy site" — the symbolic crown
 * over the COHESION SYNERGY HUBS micro-campus reveal.
 */

import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export interface CrownPiecesHandle {
  /** 0 = hidden, 1 = fully formed crown */
  setRevealProgress: (t: number) => void;
}

interface Props {
  /** Center of the crown arc — typically directly above the campus model */
  center?: [number, number, number];
  /** Arc radius (X spread) */
  radius?: number;
  /** Number of pieces */
  count?: number;
}

const CROWN_GLB = '/models/cohesion-co-mark-v2.glb';

interface PieceCfg {
  baseAngle: number;   // position around horizontal arc, in radians
  yOffset: number;     // vertical offset from center
  tumbleAxis: THREE.Vector3;
  tumbleRate: number;
  bobAmp: number;
  bobRate: number;
  scaleMul: number;
}

export const CrownPieces = forwardRef<CrownPiecesHandle, Props>(function CrownPieces(
  { center = [0, 6.4, -1.0], radius = 3.6, count = 6 },
  fwdRef,
) {
  const gltf = useGLTF(CROWN_GLB);
  const group = useRef<THREE.Group | null>(null);
  const pieceRefs = useRef<(THREE.Group | null)[]>([]);
  const reveal = useRef(0);
  const matRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  // Shared material — pearl violet metallic with iridescence for the
  // glint as pieces tumble in light.
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E0DCEE'),
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.10,
      iridescence: 0.55,
      iridescenceIOR: 1.32,
      iridescenceThicknessRange: [160, 480],
      transparent: true,
      opacity: 0,
      emissive: new THREE.Color('#9E3CFF'),
      emissiveIntensity: 0.12,
      envMapIntensity: 1.3,
    });
    matRef.current = m;
    return m;
  }, []);

  // Build per-piece scene clones (one GLB shared, materials all swapped to
  // the same material instance so they fade in unison).
  const sceneClones = useMemo(() => {
    const arr: THREE.Object3D[] = [];
    for (let i = 0; i < count; i++) {
      const c = gltf.scene.clone(true);
      c.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).material = material;
          (obj as THREE.Mesh).castShadow = false;
          (obj as THREE.Mesh).receiveShadow = false;
        }
      });
      arr.push(c);
    }
    return arr;
  }, [gltf.scene, material, count]);

  // Normalize the imported model so scale prop is consistent across the
  // crown — each piece should read as roughly 0.55u wide.
  const fitTransform = useMemo(() => {
    const box = new THREE.Box3().setFromObject(sceneClones[0]);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return { offset: center.clone().multiplyScalar(-1), unitScale: 0.55 / maxDim };
  }, [sceneClones]);

  // Generate per-piece configs — deterministic so the crown looks
  // intentional, not random.
  const pieces: PieceCfg[] = useMemo(() => {
    const arr: PieceCfg[] = [];
    // Arrange pieces in an arc from -70deg to +70deg above center
    const arcStart = -1.22;
    const arcEnd   =  1.22;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const angle = THREE.MathUtils.lerp(arcStart, arcEnd, t);
      // Deterministic seed: small wave for Y offset so the arc isn't flat
      const yOffset = Math.sin(t * Math.PI) * 0.55 - 0.1;
      // Tumble axes chosen so adjacent pieces don't all spin the same way
      const axisIdx = i % 3;
      const axis = axisIdx === 0 ? new THREE.Vector3(0.2, 1, 0.1).normalize()
                 : axisIdx === 1 ? new THREE.Vector3(1, 0.3, 0.2).normalize()
                 :                 new THREE.Vector3(0.4, 0.6, 1).normalize();
      arr.push({
        baseAngle: angle,
        yOffset,
        tumbleAxis: axis,
        tumbleRate: 0.18 + (i % 4) * 0.06,
        bobAmp: 0.10 + (i % 3) * 0.04,
        bobRate: 0.32 + (i % 5) * 0.05,
        scaleMul: 0.85 + ((i * 0.13) % 0.5),
      });
    }
    return arr;
  }, [count]);

  useImperativeHandle(fwdRef, () => ({
    setRevealProgress: (t) => { reveal.current = THREE.MathUtils.clamp(t, 0, 1); },
  }), []);

  // Smooth the reveal so manual jumps don't pop
  const smoothed = useRef(0);

  useFrame((state) => {
    if (!group.current) return;
    const time = state.clock.elapsedTime;
    smoothed.current = THREE.MathUtils.lerp(smoothed.current, reveal.current, 0.06);
    const r = smoothed.current;

    // Master material opacity
    if (matRef.current) {
      matRef.current.opacity = r * 0.85;
      matRef.current.visible = r > 0.005;
    }

    // Per-piece animation
    for (let i = 0; i < pieceRefs.current.length; i++) {
      const pr = pieceRefs.current[i];
      if (!pr) continue;
      const p = pieces[i];
      // Position on the arc (X swing + Y bob + Z drift toward camera as reveal grows)
      const xx = Math.sin(p.baseAngle) * radius;
      const yy = p.yOffset + Math.sin(time * p.bobRate + i) * p.bobAmp;
      const zz = -Math.cos(p.baseAngle) * radius * 0.45 + r * 0.3;
      pr.position.set(xx, yy, zz);

      // Tumble around the assigned axis
      const ang = time * p.tumbleRate;
      pr.quaternion.setFromAxisAngle(p.tumbleAxis, ang);

      // Scale grows in with reveal so pieces "form" as the crown completes
      const s = p.scaleMul * (0.4 + 0.6 * r);
      pr.scale.setScalar(s);
    }
  });

  return (
    <group ref={group} position={center}>
      {pieces.map((_, i) => (
        <group key={i} ref={(el) => { pieceRefs.current[i] = el; }}>
          <primitive
            object={sceneClones[i]}
            position={fitTransform.offset}
            scale={fitTransform.unitScale}
          />
        </group>
      ))}
    </group>
  );
});

// Preload so it's hot when climax fires
useGLTF.preload(CROWN_GLB);
