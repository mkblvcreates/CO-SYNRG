'use client';

import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * SplatAmbient — soft volumetric haze rendered as a Gaussian-splat
 * field using SparkJS 2.0 (World Labs). Sits behind the climax act
 * to thicken the depth of the 3D world without adding heavy geometry.
 *
 * Perf-gated: only mounts when WebGL2 is available AND viewport >= 768
 * AND devicePixelRatio < 2.5 (avoid blowing up retina iPads in landscape).
 * The component is also a no-op if SparkJS fails to dynamic-import, so
 * the rest of the scene keeps running cleanly.
 *
 * The splat field is generated programmatically — no remote assets, no
 * bandwidth cost beyond the SparkJS runtime itself. Color: warm-cool
 * gradient drifting through cyan-bone, opacity ~0.18 → 0.32.
 */

interface Props {
  /** World-space position of the haze cloud center. */
  position?: [number, number, number];
  /** Rough radius the cloud occupies. */
  radius?: number;
  /** When false, the splat field is removed from the scene. */
  active?: boolean;
}

export function SplatAmbient({
  position = [0, 0.2, -3.2],
  radius = 6.5,
  active = true,
}: Props) {
  const { scene, gl } = useThree();
  const splatGroupRef = useRef<THREE.Group | null>(null);
  const sparkRendererRef = useRef<THREE.Object3D | null>(null);
  const driftPhase = useRef(0);

  useEffect(() => {
    if (!active) return;

    // Perf gates
    if (typeof window === 'undefined') return;
    if (window.innerWidth < 768) return;
    if (window.devicePixelRatio >= 2.5) return;
    const ctx = gl.getContext();
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && ctx instanceof WebGL2RenderingContext;
    if (!isWebGL2) return;

    let disposed = false;
    const group = new THREE.Group();
    group.position.set(position[0], position[1], position[2]);
    scene.add(group);
    splatGroupRef.current = group;

    // Dynamic import so SparkJS only loads when this component actually mounts
    // and passes the perf gate — keeps initial bundle light.
    import('@sparkjsdev/spark')
      .then(async (Spark) => {
        if (disposed) return;
        try {
          // Attach a SparkRenderer to the scene so splats are blended into the
          // existing render pass. The renderer is invisible itself — it's a
          // coordinator that registers SplatMesh draw calls per frame.
          const sparkRenderer = new Spark.SparkRenderer({ renderer: gl });
          scene.add(sparkRenderer);
          sparkRendererRef.current = sparkRenderer;

          // Build a programmatic spherical cloud of Gaussian points using
          // PackedSplats + constructSpherePoints, then wrap in a SplatMesh.
          // The result is a soft haze field — no asset download required.
          const packed = new Spark.PackedSplats({ maxSplats: 14000 });
          Spark.constructSpherePoints({
            splats: packed,
            origin: new THREE.Vector3(0, 0, 0),
            radius: radius,
            maxDepth: 5,
            pointRadius: 0.42,
            pointThickness: 0.34,
            color: (color: THREE.Color, point: THREE.Vector3) => {
              // Warm-cool gradient: cool at top, faint warmth near base
              const t = THREE.MathUtils.clamp(point.y / radius * 0.5 + 0.5, 0, 1);
              const cool = new THREE.Color('#A8C0E8');
              const bone = new THREE.Color('#E6E2D2');
              color.copy(cool).lerp(bone, 1 - t).multiplyScalar(0.55);
            },
          });

          const splatMesh = new Spark.SplatMesh({ packedSplats: packed });
          // Soft + back-of-scene: no occlusion of the campus crown
          splatMesh.renderOrder = -10;
          // Slight scale stretch so the haze reads volumetric, not spherical
          splatMesh.scale.set(1, 0.62, 1);

          group.add(splatMesh);
        } catch (err) {
          // Silent fail — the rest of the scene is unaffected
          console.warn('SplatAmbient: SparkJS init failed, continuing without splat layer', err);
        }
      })
      .catch((err) => {
        console.warn('SplatAmbient: SparkJS dynamic import failed', err);
      });

    return () => {
      disposed = true;
      if (splatGroupRef.current) {
        scene.remove(splatGroupRef.current);
        splatGroupRef.current.traverse((obj) => {
          const mesh = obj as THREE.Mesh & { dispose?: () => void };
          if (mesh.geometry) mesh.geometry.dispose?.();
          if (mesh.material && !Array.isArray(mesh.material)) {
            (mesh.material as THREE.Material).dispose?.();
          }
          mesh.dispose?.();
        });
        splatGroupRef.current = null;
      }
      if (sparkRendererRef.current) {
        scene.remove(sparkRendererRef.current);
        sparkRendererRef.current = null;
      }
    };
  }, [active, gl, scene, position, radius]);

  // Slow drift — barely perceptible — to keep haze feeling alive
  useFrame((_state, delta) => {
    if (!splatGroupRef.current) return;
    driftPhase.current += delta * 0.04;
    splatGroupRef.current.rotation.y = Math.sin(driftPhase.current) * 0.08;
    splatGroupRef.current.position.y =
      position[1] + Math.sin(driftPhase.current * 0.7) * 0.18;
  });

  return null;
}
