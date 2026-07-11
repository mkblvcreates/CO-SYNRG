'use client';

/**
 * LightStrand — thin additive line from a pavilion to the world center.
 * Renders as a quadratic curve, so strands arc gracefully rather than
 * cutting straight through the water.
 */

import { useMemo } from 'react';
import * as THREE from 'three';

type Props = {
  from: [number, number, number];
  to: [number, number, number];
  arc?: number;       // 0-1 controls how much the midpoint bows upward
  color?: string;
  opacity?: number;
  segments?: number;
};

export function LightStrand({
  from,
  to,
  arc = 0.4,
  color = '#9FE4FF',
  opacity = 0.45,
  segments = 32,
}: Props) {
  const geom = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().lerp(b, 0.5);
    mid.y += a.distanceTo(b) * arc;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const points = curve.getPoints(segments);
    const g = new THREE.BufferGeometry().setFromPoints(points);
    return g;
  }, [from, to, arc, segments]);

  return (
    // @ts-ignore - line is a valid Three.js primitive
    <line geometry={geom}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </line>
  );
}
