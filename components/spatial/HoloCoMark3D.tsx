'use client';

/**
 * HoloCoMark3D — small dedicated R3F canvas rendering the COHESION CO-mark
 * 3D glTF asset. Mounted into the GlobalNav header slot via portal.
 *
 * Slot: <div id="holo-co-mark-slot"> in GlobalNav
 *
 * Loads /models/cohesion-co-mark.glb (5.3MB). Slow continuous y-rotation,
 * subtle z-axis pulse. Self-illuminated material is preserved from the glTF.
 *
 * Independent canvas so we don't pay R3F bridge overhead inside the main
 * WorldCanvas. ~64px square in nav.
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';

const MODEL_PATH = '/models/cohesion-co-mark-v2.glb';

function CoMarkModel() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(MODEL_PATH);

  // Clone scene once so multiple mounts don't fight over the same nodes
  const cloned = useRef<THREE.Group | null>(null);
  if (!cloned.current && scene) {
    cloned.current = scene.clone(true);
    // Enhance materials — boost emissive for the holographic feel
    cloned.current.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        const mesh = node as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && 'emissiveIntensity' in mat) {
          mat.emissiveIntensity = Math.max(mat.emissiveIntensity ?? 0, 0.45);
          mat.toneMapped = false;
        }
      }
    });
  }

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = t * 0.4;
    groupRef.current.rotation.x = Math.sin(t * 0.5) * 0.08;
    const pulse = 1.0 + Math.sin(t * 1.4) * 0.03;
    groupRef.current.scale.setScalar(pulse);
  });

  if (!cloned.current) return null;
  return <primitive ref={groupRef} object={cloned.current} />;
}

// Preload the model
useGLTF.preload(MODEL_PATH);

export function HoloCoMark3D() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // Find the slot — GlobalNav renders <div id="holo-co-mark-slot" />
    const el = document.getElementById('holo-co-mark-slot');
    setSlot(el);

    // If slot mounts after us, watch for it
    if (!el) {
      const obs = new MutationObserver(() => {
        const found = document.getElementById('holo-co-mark-slot');
        if (found) {
          setSlot(found);
          obs.disconnect();
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      return () => obs.disconnect();
    }
  }, []);

  if (!slot) return null;

  return createPortal(
    <div
      aria-hidden
      style={{
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 2.4], fov: 32 }}
        gl={{
          antialias: true,
          alpha: true,
          premultipliedAlpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        style={{ background: 'transparent', width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.6} color="#dcefff" />
        <directionalLight position={[3, 4, 5]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-2, -1, 2]} intensity={0.6} color="#9FE4FF" />
        <CoMarkModel />
      </Canvas>
    </div>,
    slot,
  );
}
