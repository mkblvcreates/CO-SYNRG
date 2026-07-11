/**
 * COHESION SYNERGY v0.16 — CameraRig
 *
 * Owns the active PerspectiveCamera. Reads master progress from Zustand
 * (driven by GSAP timeline / scroll-as-clock) and interpolates between
 * adjacent perspectives. Pure vanilla Three vector math inside an R3F
 * useFrame hook.
 */
'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useWorld } from '@/lib/v16/store';
import { bracket } from '@/lib/v16/perspectives';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// smooth in/out
const ease = (t: number) => t * t * (3 - 2 * t);

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const lookAtVec = useRef(new THREE.Vector3(0, 0.6, 0));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());

  useEffect(() => {
    // Initial pose: first perspective
    const first = bracket(0).a;
    camera.position.set(...first.position);
    camera.fov = first.fov;
    lookAtVec.current.set(...first.lookAt);
    camera.lookAt(lookAtVec.current);
    camera.updateProjectionMatrix();
  }, [camera]);

  useFrame((_, dt) => {
    const progress = useWorld.getState().progress;
    const { a, b, t } = bracket(progress);
    const k = ease(t);
    targetPos.current.set(
      lerp(a.position[0], b.position[0], k),
      lerp(a.position[1], b.position[1], k),
      lerp(a.position[2], b.position[2], k)
    );
    targetLook.current.set(
      lerp(a.lookAt[0], b.lookAt[0], k),
      lerp(a.lookAt[1], b.lookAt[1], k),
      lerp(a.lookAt[2], b.lookAt[2], k)
    );
    const targetFov = lerp(a.fov, b.fov, k);

    // critically-damped follow
    const follow = Math.min(1, dt * 4.5);
    camera.position.lerp(targetPos.current, follow);
    lookAtVec.current.lerp(targetLook.current, follow);
    camera.lookAt(lookAtVec.current);
    if (Math.abs(camera.fov - targetFov) > 0.01) {
      camera.fov = lerp(camera.fov, targetFov, follow);
      camera.updateProjectionMatrix();
    }
  });
  return null;
}
