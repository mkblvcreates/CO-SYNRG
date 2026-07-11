/**
 * WaterBackdrop — the water + environment layer of WorldCanvasV17 (white
 * sky, lavender veil, ink-on-paper heightfield water with pointer ripple
 * injection), without the pod campus / hero mark / orbs / splats. Reused as
 * a persistent backdrop on `/` (entry gate) and `/standard` (hero), not the
 * `/world` destination scene itself — those routes want the water's mood
 * and cursor-reactivity, not the full spatial destination.
 *
 * Same capability-probed initial water quality + DPR cap as WorldCanvasV17
 * (see lib/v16/capabilityProbe.ts) — mounting this before the visitor has
 * committed to /world is a deliberate, accepted trade-off, so it still
 * needs the same mobile-safety floor rather than skipping it.
 */
'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { WaterSystem, WaterQualityKey } from '@/components/v16/engine/WaterSystem';
import { QualityManager } from '@/components/v16/engine/QualityManager';
import { EnvironmentV17 } from './scene/EnvironmentV17';
import { WaterSurfaceV17 } from './scene/WaterSurfaceV17';
import { ColorGrade } from './scene/ColorGrade';
import { probeInitialWaterQuality } from '@/lib/v16/capabilityProbe';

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

function BackdropContent({
  system,
  quality,
}: {
  system: WaterSystem;
  quality: QualityManager;
}) {
  return (
    <>
      <EnvironmentV17 />
      <WaterSurfaceV17 system={system} />
      <EngineLoop system={system} quality={quality} />
      <ColorGrade />
    </>
  );
}

export function WaterBackdrop() {
  const [initialQuality] = useState<WaterQualityKey>(() => probeInitialWaterQuality());
  const system = useMemo(() => new WaterSystem(initialQuality), [initialQuality]);
  const qualityMgr = useMemo(() => new QualityManager(), []);

  useEffect(() => {
    return () => system.dispose();
  }, [system]);

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: '#FFFFFF',
      }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.92,
          outputColorSpace: THREE.SRGBColorSpace as any,
        }}
        camera={{ position: [0, 2.4, 8], fov: 42, near: 0.1, far: 220 }}
        dpr={[1, 1.5]}
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        <Suspense fallback={null}>
          <BackdropContent system={system} quality={qualityMgr} />
        </Suspense>
      </Canvas>
    </div>
  );
}
