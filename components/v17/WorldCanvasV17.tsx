/**
 * COHESION SYNERGY v0.17 — WorldCanvas
 *
 * Single persistent R3F + WebGL2 canvas. Owns:
 *   - WaterSystem (reused from v16 — heightfield + normals work)
 *   - QualityManager frame sampling
 *   - CameraRig (reused — beat-driven dolly)
 *   - EnvironmentV17, WaterSurfaceV17, CausticFloor, PodCampus, PhotonOrbs, HeroCoMark
 *
 * Same DOM-overlay model — content cards mount over the canvas via
 * WorldCardOverlay driven by Zustand activeCard.
 */
'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { WaterSystem, WaterQualityKey } from '@/components/v16/engine/WaterSystem';
import { QualityManager } from '@/components/v16/engine/QualityManager';
import { CameraRig } from '@/components/v16/engine/CameraRig';
import { EnvironmentV17 } from './scene/EnvironmentV17';
import { WaterSurfaceV17 } from './scene/WaterSurfaceV17';
import { CausticFloor } from './scene/CausticFloor';
import { PodCampus } from './scene/PodCampus';
import { PhotonOrbs } from './scene/PhotonOrbs';
import { HeroCoMark } from './scene/HeroCoMark';
import { SplatField } from './scene/SplatField';
import { ColorGrade } from './scene/ColorGrade';
import { useWorld } from '@/lib/v16/store';
import { probeInitialWaterQuality, probeEnableSplats } from '@/lib/v16/capabilityProbe';

function EngineLoop({
  system,
  quality,
}: {
  system: WaterSystem;
  quality: QualityManager;
}) {
  const last = useRef(performance.now());
  useFrame(() => {
    const now = performance.now();
    const dt = now - last.current;
    last.current = now;
    quality.sample(now, dt);
  });
  return null;
}

function CanvasContent({
  system,
  quality,
  enableSplats,
}: {
  system: WaterSystem;
  quality: QualityManager;
  enableSplats: boolean;
}) {
  return (
    <>
      <EnvironmentV17 />
      <CameraRig />
      <PodCampus />
      <CausticFloor system={system} />
      <HeroCoMark />
      <PhotonOrbs />
      {/* v0.19: pigment splat field on white paper — desktop-only (perf budget) */}
      {enableSplats && <SplatField count={260} />}
      <WaterSurfaceV17 system={system} />
      <EngineLoop system={system} quality={quality} />
      {/* v0.19: White System grade — no Bloom, minimal contrast + soft lavender vignette */}
      <ColorGrade />
    </>
  );
}

export function WorldCanvasV17() {
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const setPhase = useWorld((s) => s.setPhase);
  const setWaterQuality = useWorld((s) => s.setWaterQuality);
  const [initialQuality] = useState<WaterQualityKey>(() => probeInitialWaterQuality());
  const [enableSplats] = useState<boolean>(() => probeEnableSplats());
  const system = useMemo(() => new WaterSystem(initialQuality), [initialQuality]);
  const qualityMgr = useMemo(() => new QualityManager(), []);

  useEffect(() => {
    // Keep the store's waterQuality in sync with what the system was
    // actually constructed with, so WaterSurfaceV17's setQuality effect
    // is a no-op rather than immediately upgrading a probed-low mobile
    // device back to sim_256.
    setWaterQuality(initialQuality);
  }, [initialQuality, setWaterQuality]);

  useEffect(() => {
    return () => system.dispose();
  }, [system]);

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
        // v0.19 — White System field. No more #02060c firmament.
        background: '#FFFFFF',
        opacity: enteredWorld ? 1 : 0.55,
        transition: 'opacity 1100ms ease',
      }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          // v0.19 — lower exposure so the white paper doesn't blow out
          toneMappingExposure: 0.92,
          outputColorSpace: THREE.SRGBColorSpace as any,
        }}
        camera={{ position: [0, 2.4, 8], fov: 42, near: 0.1, far: 220 }}
        dpr={[1, 1.5]}
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        <Suspense fallback={null}>
          <CanvasContent system={system} quality={qualityMgr} enableSplats={enableSplats} />
        </Suspense>
      </Canvas>
    </div>
  );
}
