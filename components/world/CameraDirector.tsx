'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ANCHORS } from './anchors';

// Per spec: cinematic lerp factor 0.05 (was 0.08), micro-drift kinesis 0.005
const LERP_FACTOR = 0.05;
const KINESIS_AMP = 0.005;

/**
 * CameraDirector — drives camera position/target/FOV based on global scroll
 * progress. Scroll progress is sourced from `window.__driftProgress` which
 * the ScrollSpine writes every frame.
 *
 * Drift behavior:
 *   - Maps progress [0..1] across anchors (N anchors → N-1 segments).
 *   - Cubic-eased lerp between adjacent anchors — feels like the camera is
 *     gliding through water, not snapping.
 *   - FOV breathes between anchors so each band has its own "lens feel".
 */

// Module-scoped scroll source (no storage; reset on reload by design).
declare global {
  interface Window {
    __driftProgress?: number;
  }
}

const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();
const _curLook = new THREE.Vector3();

// gentle ease — eases in/out, never linear
function ease(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function CameraDirector() {
  const { camera } = useThree();
  const initialized = useRef(false);

  useFrame(() => {
    const p = Math.max(0, Math.min(1, window.__driftProgress ?? 0));
    const segs = ANCHORS.length - 1;
    const scaled = p * segs;
    const i = Math.min(Math.floor(scaled), segs - 1);
    const local = ease(scaled - i);

    const a = ANCHORS[i];
    const b = ANCHORS[i + 1];

    _pos.lerpVectors(a.pos, b.pos, local);
    _look.lerpVectors(a.look, b.look, local);

    // Smooth-follow on first frame as well — but snap initial to anchor 0
    if (!initialized.current) {
      camera.position.copy(_pos);
      _curLook.copy(_look);
      initialized.current = true;
    } else {
      camera.position.lerp(_pos, LERP_FACTOR);
      _curLook.lerp(_look, LERP_FACTOR);
    }

    // Kinesis: low-frequency oscillation on look-target. World breathes.
    const t = performance.now() * 0.001;
    const dx = Math.sin(t * 0.13) * KINESIS_AMP;
    const dy = Math.cos(t * 0.17) * KINESIS_AMP * 0.7;
    const kinesicLook = _curLook.clone();
    kinesicLook.x += dx;
    kinesicLook.y += dy;
    camera.lookAt(kinesicLook);

    // FOV breathing
    const persp = camera as THREE.PerspectiveCamera;
    if (persp.isPerspectiveCamera) {
      const fov = a.fov + (b.fov - a.fov) * local;
      if (Math.abs(persp.fov - fov) > 0.01) {
        persp.fov = persp.fov + (fov - persp.fov) * LERP_FACTOR;
        persp.updateProjectionMatrix();
      }
    }
  });

  return null;
}
