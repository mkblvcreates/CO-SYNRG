'use client';

/**
 * VolumetricSplatHaze — Spark 2.0 Gaussian splat volumetric scattering medium.
 *
 * Path C of the "WaterSplatting" architecture: rather than running their
 * CUDA/nerfstudio pipeline, we mimic the *technique* in-browser. The paper's
 * key insight is that 3D Gaussian splats can represent a participating medium
 * (water column scattering) when authored as a dense low-opacity cloud.
 *
 * Spark 2.0 ships `generators.snowBox` — a GPU-resident animated Gaussian
 * splat field with drift dynamics. We repurpose it: upward fall direction +
 * tiny anisotropic splats + low opacity + cool oceanic colors = a real
 * volumetric water-density haze that wraps each anchor band.
 *
 * Renders into the same SparkRenderer (created once at canvas mount).
 * Drift advances every frame via Spark's onFrame hook.
 *
 * No external assets. All splats generated on-GPU.
 */

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SparkRenderer, generators } from '@sparkjsdev/spark';

type Props = {
  /** World-space center of the haze band */
  center?: [number, number, number];
  /** Width / height / depth of the band */
  size?: [number, number, number];
  /** How many splats. 1500–3500 is a good range. */
  numSplats?: number;
  /** Base color of the cloud — oceanic teal by default */
  color1?: string;
  /** Highlight color — luminous cyan/white */
  color2?: string;
  /** 0..1 — overall density */
  opacity?: number;
  /** Vertical drift velocity (negative = upward) */
  driftVelocity?: number;
};

export function VolumetricSplatHaze({
  center = [0, 0, 0],
  size = [22, 10, 22],
  numSplats = 2200,
  color1 = '#0a3a52',
  color2 = '#cfe8ff',
  opacity = 0.18,
  driftVelocity = -0.08,
}: Props) {
  const { scene, gl, camera } = useThree();
  const sparkRef = useRef<SparkRenderer | null>(null);
  const generatorRef = useRef<ReturnType<typeof generators.snowBox> | null>(null);

  // One SparkRenderer per scene. Stash on the scene userData so multiple
  // haze bands can share it.
  const spark = useMemo<SparkRenderer>(() => {
    const ud = scene.userData as { __sparkRenderer?: SparkRenderer };
    if (ud.__sparkRenderer) return ud.__sparkRenderer;
    const r = new SparkRenderer({ renderer: gl as THREE.WebGLRenderer });
    ud.__sparkRenderer = r;
    scene.add(r);
    return r;
  }, [scene, gl]);

  useEffect(() => {
    sparkRef.current = spark;

    const [cx, cy, cz] = center;
    const [sx, sy, sz] = size;
    const box = new THREE.Box3(
      new THREE.Vector3(cx - sx / 2, cy - sy / 2, cz - sz / 2),
      new THREE.Vector3(cx + sx / 2, cy + sy / 2, cz + sz / 2),
    );

    const result = generators.snowBox({
      box,
      numSplats,
      // Negative Y in fallDirection means splats drift downward by default.
      // We invert to get UPWARD water-density drift (bubbles rising).
      fallDirection: new THREE.Vector3(0, driftVelocity, 0),
      fallVelocity: 1.0,
      // Curl-like wander — the splat cloud sways laterally as it rises.
      wanderScale: 1.6,
      wanderVariance: 0.42,
      // Tiny splats — we want a *medium*, not visible particles.
      minScale: 0.04,
      maxScale: 0.14,
      // Slight horizontal anisotropy — flatter splats sell the medium look.
      anisoScale: new THREE.Vector3(1.3, 0.85, 1.3),
      color1: new THREE.Color(color1),
      color2: new THREE.Color(color2),
      opacity,
    });

    generatorRef.current = result;
    scene.add(result.snow);

    return () => {
      if (result.snow.parent) result.snow.parent.remove(result.snow);
      // SplatGenerator inherits Object3D dispose patterns through children.
      (result.snow as unknown as { dispose?: () => void }).dispose?.();
      generatorRef.current = null;
    };
  }, [spark, scene, center, size, numSplats, color1, color2, opacity, driftVelocity]);

  // Drive the Spark renderer each frame so splats advect.
  // SparkRenderer uses its own internal THREE.Clock (autoUpdate=true by default),
  // so it advects automatically each render. We just call update() to refresh
  // sort order against the current camera.
  useFrame(() => {
    if (!sparkRef.current) return;
    sparkRef.current.update({ scene, camera });
  });

  return null;
}
