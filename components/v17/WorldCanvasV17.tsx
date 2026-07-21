/**
 * COHESION SYNERGY v0.17 — WorldCanvas
 *
 * Single persistent R3F + WebGL2 canvas. Owns:
 *   - WaterSystem (reused from v16 — heightfield + normals work)
 *   - QualityManager frame sampling
 *   - CameraRig (reused — beat-driven dolly)
 *   - EnvironmentV17, WaterSurfaceV17, SigilRing (9 canonical), HeroCoMark
 *
 * v0.24 — simplified to water + mark + 9 orbiting spheres only; the
 * underwater pod campus and its caustic floor were removed to keep the
 * scene reading as one clean HUD/HUB formation around the mark.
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
import { SigilField } from './scene/SigilField';
import { HeroCoMark } from './scene/HeroCoMark';
import { BuildingStack } from './scene/BuildingStack';
import { ColorGrade } from './scene/ColorGrade';
import { useWorld } from '@/lib/v16/store';
import { probeInitialWaterQuality } from '@/lib/v16/capabilityProbe';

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
}: {
  system: WaterSystem;
  quality: QualityManager;
}) {
  // The 3D CO-mark stays hidden through the intro journey — it belongs to
  // the exploration scene (mark + DOM ring menu) that only exists after
  // the sigil corridor and proof-architecture acts complete.
  const phase = useWorld((s) => s.phase);
  return (
    <>
      <EnvironmentV17 />
      <CameraRig />
      {phase !== 'intro' && <HeroCoMark />}
      {/* 3D glyph discs and the menu glyphs never show together — the
          corridor discs "become" the menu at handoff. In exploration the
          scene carries no discs; RETURN lives as a static DOM button
          (see ReturnButton in app/world/page.tsx). */}
      {phase === 'intro' && <SigilField />}
      <BuildingStack />
      <WaterSurfaceV17 system={system} moveTracers />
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
          <CanvasContent system={system} quality={qualityMgr} />
        </Suspense>
      </Canvas>
    </div>
  );
}
