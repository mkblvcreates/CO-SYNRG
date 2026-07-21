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

  useFrame((state, dt) => {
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
    let targetFov = lerp(a.fov, b.fov, k);
    // Portrait fit-width: perspective fovs are authored for landscape
    // (vertical fov). On narrow/mobile aspects, widen the vertical fov so
    // the HORIZONTAL framing is preserved — otherwise every authored shot
    // (sigil orbs especially) crops at the sides on a phone.
    if (camera.aspect < 1) {
      const halfV = Math.atan(Math.tan((targetFov * Math.PI) / 360) / camera.aspect);
      targetFov = (halfV * 360) / Math.PI;
    }

    // Idle breathing — a slow, small Lissajous drift layered on top of the
    // resting shot so a beat never reads as a dead-locked static frame.
    // Subtle by design: this must not compete with card-overlay legibility
    // or read as camera shake.
    const time = state.clock.getElapsedTime();
    targetPos.current.x += Math.sin(time * 0.17) * 0.05;
    targetPos.current.y += Math.sin(time * 0.11 + 1.3) * 0.03;
    targetLook.current.x += Math.cos(time * 0.13 + 0.6) * 0.025;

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
