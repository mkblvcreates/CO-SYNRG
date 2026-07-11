'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * SoleaCompanionOrb — small photon companion that joins the drift from
 * Anchor 2 onward (p > 0.16) and swims alongside the camera.
 *
 * ~480 additive point sprites in a loose sphere. Position lerps toward a
 * moving offset ahead-right of the camera with a gentle figure-8 wander,
 * so it feels alive rather than bolted to the lens.
 *
 * Zero per-frame allocations. Cheap enough for mobile.
 */

const COUNT = 480;
const RADIUS = 0.22;

function buildSprite(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(159,228,255,0.8)');
  grad.addColorStop(1, 'rgba(159,228,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const _target = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export function SoleaCompanionOrb() {
  const { camera } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);

  const { geometry, sprite } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const jitter = 1 + Math.sin(i * 17.23) * 0.35;
      pos[i * 3 + 0] = Math.cos(theta) * r * RADIUS * jitter;
      pos[i * 3 + 1] = y * RADIUS * jitter;
      pos[i * 3 + 2] = Math.sin(theta) * r * RADIUS * jitter;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, sprite: buildSprite() };
  }, []);

  useFrame((state) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const t = state.clock.elapsedTime;
    const p =
      (typeof window !== 'undefined' ? (window as any).__driftProgress : 0) ?? 0;

    // Companion joins from Anchor 2 onward
    const presence = Math.max(0, Math.min(1, (p - 0.16) / 0.05));
    pts.visible = presence > 0.001;
    if (matRef.current) matRef.current.opacity = presence * 0.9;
    if (!pts.visible) return;

    // Offset ahead-right of the camera + gentle figure-8 wander
    camera.getWorldDirection(_forward);
    _right.crossVectors(_forward, _up).normalize();
    _target
      .copy(camera.position)
      .addScaledVector(_forward, 4.2)
      .addScaledVector(_right, 1.7 + Math.sin(t * 0.31) * 0.35)
      .addScaledVector(_up, -0.3 + Math.sin(t * 0.47) * 0.28 * Math.cos(t * 0.19));

    pts.position.lerp(_target, 0.035);
    pts.rotation.y = t * 0.4;
    const s = 1 + Math.sin(t * 1.2) * 0.06;
    pts.scale.setScalar(s * presence);
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={matRef}
        map={sprite}
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#BFE9FF"
        toneMapped={false}
      />
    </points>
  );
}
