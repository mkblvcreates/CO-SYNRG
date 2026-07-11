'use client';

import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { WorldStage } from './WorldStage';
import { CameraDirector } from './CameraDirector';
import { Anchor1Arrival } from './Anchor1Arrival';
import { Anchor2Spine } from './Anchor2Spine';
import { Anchor3OneCohesion } from './Anchor3OneCohesion';
import { Anchor4Hub } from './Anchor4Hub';
import { Anchor5Campus } from './Anchor5Campus';
import { Anchor6OnRamps } from './Anchor6OnRamps';
import { SoleaCompanionOrb } from './SoleaCompanionOrb';
import { useSharedCamera } from './SharedCameraContext';
import { useEffect, useState, lazy, Suspense } from 'react';

// Spark 2.0 Gaussian-splat volumetric haze — desktop only (perf budget).
// Lazy so the Spark runtime never loads on devices that won't render it.
const VolumetricSplatHaze = lazy(() =>
  import('./VolumetricSplatHaze').then((m) => ({ default: m.VolumetricSplatHaze }))
);

/**
 * WorldCanvas v0.15.
 *
 * Props:
 *   • transparent: when true, this canvas has transparent bg and the
 *     atmosphere (water/fog/god-rays) is rendered by a stacked WebGPU canvas
 *     below. When false, this canvas paints its own atmosphere inline.
 *
 * Post-stack (Apple-grade) is preserved in both modes:
 *   • Bloom: high luminance threshold 0.85, low intensity 0.55, mipmapBlur
 *   • Vignette: pushed to 0.55 darkness, offset 0.3
 *   • NO ChromaticAberration
 */

function CameraStateBridge() {
  // Mirrors R3F camera into the shared context refs each frame, so the
  // WebGPU atmosphere canvas can stay locked.
  const sharedCam = useSharedCamera();
  const { camera } = useThree();
  useFrame(() => {
    sharedCam.positionRef.current.copy(camera.position);
    // Look-at target — derive from camera matrix forward vector
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    sharedCam.targetRef.current.copy(camera.position).add(dir.multiplyScalar(8));
    sharedCam.fovRef.current = (camera as THREE.PerspectiveCamera).fov;
  });
  return null;
}

export function WorldCanvas({ transparent = false }: { transparent?: boolean }) {
  // Perf budget: Spark splat haze only on fine-pointer, wide-viewport devices.
  const [enableSplats, setEnableSplats] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const wide = window.innerWidth >= 1024;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnableSplats(fine && wide && !reduced);
  }, []);

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: transparent ? 1 : 0,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: transparent,
          premultipliedAlpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{ position: [0, 0.8, 11.5], fov: 38, near: 0.1, far: 240 }}
        style={{ background: transparent ? 'transparent' : '#02141e' }}
      >
        <CameraStateBridge />

        {/* In single-canvas fallback, render full atmosphere here */}
        {!transparent && <WorldStage />}

        {/* In dual-canvas mode, render only minimal lighting + content */}
        {transparent && <ContentOnlyLighting />}

        <Anchor1Arrival />
        <Anchor2Spine />
        <Anchor3OneCohesion />
        <Anchor4Hub />
        <Anchor5Campus />
        <Anchor6OnRamps />
        <SoleaCompanionOrb />

        {/* Spark 2.0 volumetric water-density haze — arrival + spine bands */}
        {enableSplats && (
          <Suspense fallback={null}>
            <VolumetricSplatHaze
              center={[0, -1, -6]}
              size={[26, 12, 30]}
              numSplats={1800}
              opacity={0.14}
            />
            <VolumetricSplatHaze
              center={[0, 0, -60]}
              size={[30, 14, 60]}
              numSplats={2000}
              opacity={0.12}
            />
          </Suspense>
        )}

        <CameraDirector />

        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.55}
            luminanceThreshold={0.85}
            luminanceSmoothing={0.95}
            mipmapBlur
            radius={0.4}
          />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

/** Lights only — no atmospheric geometry. Used in dual-canvas mode where
 *  atmosphere is rendered by the WebGPU canvas below. */
function ContentOnlyLighting() {
  return (
    <>
      <ambientLight intensity={0.45} color="#0a3a52" />
      <directionalLight position={[10, 30, 12]} intensity={1.4} color="#dcefff" />
      <pointLight position={[0, -20, 0]} intensity={0.5} color="#0a5a78" distance={80} />
      {/* Subtle fog for depth coherence even in dual mode */}
      <fog attach="fog" args={['#031e2e', 14, 110]} />
    </>
  );
}
