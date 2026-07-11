/**
 * COHESION SYNERGY v0.16 — WorldCanvas
 *
 * Single persistent R3F + WebGL2 canvas. Owns:
 *  - WaterSystem instance (vanilla Three inside R3F)
 *  - QualityManager frame sampling
 *  - CameraRig, SceneEnvironment, Anchors, 9 Orbs, WaterSurface
 *
 * No DOM page swaps — content lives in DOM overlays driven by Zustand.
 * WebGPU detection plumbed for future TSL upgrade; not required for v0.16.
 */
'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { WaterSystem } from './engine/WaterSystem';
import { QualityManager } from './engine/QualityManager';
import { CameraRig } from './engine/CameraRig';
import { WaterSurface } from './scene/WaterSurface';
import { SceneEnvironment } from './scene/SceneEnvironment';
import { Anchors } from './scene/Anchors';
import { NineOrbs } from './scene/NineOrbs';
import { useWorld } from '@/lib/v16/store';

function EngineLoop({ system, quality }: { system: WaterSystem; quality: QualityManager }) {
  const last = useRef(performance.now());
  useFrame(() => {
    const now = performance.now();
    const dt = now - last.current;
    last.current = now;
    quality.sample(now, dt);
  });
  return null;
}

function CanvasContent({ system, quality }: { system: WaterSystem; quality: QualityManager }) {
  return (
    <>
      <SceneEnvironment />
      <CameraRig />
      <Anchors />
      <NineOrbs />
      <WaterSurface system={system} />
      <EngineLoop system={system} quality={quality} />
    </>
  );
}

export function WorldCanvas() {
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const setPhase = useWorld((s) => s.setPhase);
  const system = useMemo(() => new WaterSystem('sim_256'), []);
  const qualityMgr = useMemo(() => new QualityManager(), []);

  useEffect(() => {
    return () => system.dispose();
  }, [system]);

  // WebGL2 capability check. Fall back if unavailable.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    if (!gl2) {
      setPhase('fallback');
    }
  }, [setPhase]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: '#02060c',
        opacity: enteredWorld ? 1 : 0.4,
        transition: 'opacity 900ms ease',
      }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        }}
        camera={{ position: [0, 2.4, 8], fov: 42, near: 0.1, far: 200 }}
        dpr={[1, 1.8]}
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        <Suspense fallback={null}>
          <CanvasContent system={system} quality={qualityMgr} />
        </Suspense>
      </Canvas>
    </div>
  );
}
