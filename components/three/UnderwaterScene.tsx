'use client';

import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  ChromaticAberration,
  Vignette,
  Noise,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Suspense, useMemo, useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { CustomEase } from 'gsap/dist/CustomEase';
import { WaterSurface } from './WaterSurface';
import { CoMark3D, type CoMarkHandle } from './CoMark3D';
import { CoMarkPBRGhost } from './CoMarkPBRGhost';
import { CrownPieces, type CrownPiecesHandle } from './CrownPieces';
import { OrbIntelligence, ORB_CONFIGS, OrbitRingGuide } from './OrbIntelligence';
import { HologramSplat } from './HologramSplat';
import { Caustics } from './Caustics';
import { Particulate } from './Particulate';
import { LightShafts } from './LightShafts';
import { CampusReveal, type CampusRevealHandle } from './CampusReveal';
import { SplatAmbient } from './SplatAmbient';
import { TurrellAperture, type TurrellApertureHandle } from './TurrellAperture';
import { HoloCoMark, type HoloCoMarkHandle } from './HoloCoMark';
import { useTheme } from '@/lib/theme-context';
import { on } from '@/lib/spatial-bus';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(CustomEase);
  if (!CustomEase.get('cohesion')) {
    CustomEase.create('cohesion', 'M0,0 C0.2,0.0 0.05,1.0 1,1');
  }
}

/**
 * UnderwaterScene v0.5 — persistent single-world canvas.
 *
 * The scene mounts ONCE at the layout level (canvas survives across hash
 * anchor changes). The SpatialScrollSystem drives the camera + fracture
 * + campus reveal handles via the exposed ref.
 *
 * Sun/moon are NEVER visible. Light is FELT through:
 *   - HDRI envmap (drei <Environment background={false} />) → reflections
 *   - Hidden directional from top-left (warm) + bottom-right (cool/lunar)
 *   - Caustics + chromatic-aberration post stack
 *   - Hologram envelope around CO mark
 */

export interface UnderwaterSceneHandle {
  setCamera: (pos: THREE.Vector3Tuple, lookAt: THREE.Vector3Tuple) => void;
  setFractureProgress: (t: number) => void;
  setCampusReveal: (t: number) => void;
  setCoMarkLift: (y: number) => void;
  setEnvDarken: (t: number) => void;
  /** v0.11 — 0 = full descent loader (aperture + holo CO mark in view),
      1 = descent complete (aperture faded, holo glyph gone, underwater
      scene revealed). Used by the SanctuaryDescent overlay to drive a
      camera dolly + aperture dissolve when the user clicks to enter. */
  setDescentProgress: (t: number) => void;
}

interface Props {
  className?: string;
  isMobile?: boolean;
}

export const UnderwaterScene = forwardRef<UnderwaterSceneHandle, Props>(function UnderwaterScene(
  { className, isMobile = false },
  ref,
) {
  // forwarded controls from the inner scene contents
  const innerRef = useRef<UnderwaterSceneHandle | null>(null);

  useImperativeHandle(ref, () => ({
    setCamera: (p, l) => innerRef.current?.setCamera(p, l),
    setFractureProgress: (t) => innerRef.current?.setFractureProgress(t),
    setCampusReveal: (t) => innerRef.current?.setCampusReveal(t),
    setCoMarkLift: (y) => innerRef.current?.setCoMarkLift(y),
    setEnvDarken: (t) => innerRef.current?.setEnvDarken(t),
    setDescentProgress: (t) => innerRef.current?.setDescentProgress(t),
  }), []);

  return (
    <div className={`relative w-full h-full ${className ?? ''}`}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.6, 5.0], fov: 52, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
          localClippingEnabled: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        onCreated={({ gl }) => {
          const ctx = gl.getContext() as WebGL2RenderingContext;
          if (typeof WebGL2RenderingContext === 'undefined' || !(ctx instanceof WebGL2RenderingContext)) {
            console.warn('SYNERG: WebGL2 not available — visuals may degrade.');
          }
          gl.localClippingEnabled = true;
          // v0.9 — explicit ACES filmic tone mapping for cinematic feel.
          // The envDarken-driven exposure lerp continues to operate on top.
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
        shadows={false}
      >
        <Suspense fallback={null}>
          <SceneContents isMobile={isMobile} innerRef={innerRef} />
        </Suspense>
      </Canvas>
    </div>
  );
});

function SceneContents({
  isMobile,
  innerRef,
}: {
  isMobile: boolean;
  innerRef: React.MutableRefObject<UnderwaterSceneHandle | null>;
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { scene, camera, gl } = useThree();
  const introDone = useRef(false);
  // v0.11 — reveal flag: false while descent is showing, true once descent-complete fires.
  // Drives a single <group> wrapping all underwater hero elements so they
  // stay completely hidden behind the aperture during the loader.
  const [worldRevealed, setWorldRevealed] = useState(false);

  // Persistent state lerped per frame for buttery camera moves
  const targetPos = useRef(new THREE.Vector3(0, 0.6, 5.0));
  const targetLook = useRef(new THREE.Vector3(0, -0.4, -1.3));
  const currentLook = useRef(new THREE.Vector3(0, -0.4, -1.3));

  const coMarkRef = useRef<CoMarkHandle>(null);
  const campusRef = useRef<CampusRevealHandle>(null);
  const crownRef = useRef<CrownPiecesHandle | null>(null);
  const apertureRef = useRef<TurrellApertureHandle>(null);
  const holoRef = useRef<HoloCoMarkHandle>(null);
  const envDarken = useRef(0);
  // v0.11 — descent progress: 0 = aperture+holo fully visible, 1 = world revealed.
  // Starts at 0 so the loader scene reads on first paint; drives:
  //   - aperture mesh opacity (1 → 0) and dissolve (violet → cyan)
  //   - holo CO mark opacity (1 → 0) and dissolve
  //   - camera dolly from (0, 1.2, 8.0) [aperture pov] → (0, 0.6, 5.0) [hero pov]
  //   - underwater scene reveal (env intensity, fog, particulate fade in)
  const descentProgress = useRef(0);
  const fogColor = useMemo(() => new THREE.Color(), []);

  const waterColor = isDark ? '#070E1C' : '#0E2A3F';
  const darkWaterColor = '#020409';

  useEffect(() => {
    scene.fog = new THREE.FogExp2(new THREE.Color(waterColor), 0.045);
    return () => {
      scene.fog = null;
    };
  }, [scene, waterColor]);

  // v0.11 — Camera priming for the descent. Camera looks straight forward;
  // descent elements (aperture, CO mark) are placed in screen space via NDC
  // unprojection so they sit consistently across viewports.
  useEffect(() => {
    if (introDone.current) return;
    introDone.current = true;
    camera.position.set(0, 0.6, 6.0);
    camera.lookAt(0, 0.6, 0);
  }, [camera]);

  // Listen for descent completion — spin the descentProgress tween that
  // drives all the wiring below. Runs once.
  useEffect(() => {
    const off = on('synerg:descent-complete', () => {
      setWorldRevealed(true);
      const target = { v: 0 };
      gsap.to(target, {
        v: 1,
        duration: 2.4,
        ease: 'cohesion',
        onUpdate: () => { descentProgress.current = target.v; },
      });
    });
    return off;
  }, []);

  // v0.9 — click-interactive fracture burst.
  // Listens for 'synerg:fracture-burst' events (fired by the hero overlay
  // when the user clicks the CO mark region) and runs a one-shot GSAP burst
  // on the fracture progress. The scroll-driven director re-overwrites this
  // on next scroll, so the burst is a brief preview — then the world resets.
  useEffect(() => {
    const burstState = { v: 0 };
    const off = on('synerg:fracture-burst', ({ strength = 0.45, durationMs = 1100 }) => {
      gsap.killTweensOf(burstState);
      gsap.timeline()
        .to(burstState, {
          v: strength,
          duration: durationMs / 2000,
          ease: 'power2.out',
          onUpdate: () => coMarkRef.current?.setFractureProgress(burstState.v),
        })
        .to(burstState, {
          v: 0,
          duration: durationMs / 2000,
          ease: 'power2.in',
          onUpdate: () => coMarkRef.current?.setFractureProgress(burstState.v),
        });
    });
    return off;
  }, []);

  // Expose imperative controls
  useImperativeHandle(innerRef, () => ({
    setCamera: (p, l) => {
      targetPos.current.set(p[0], p[1], p[2]);
      targetLook.current.set(l[0], l[1], l[2]);
    },
    setFractureProgress: (t) => coMarkRef.current?.setFractureProgress(t),
    setCampusReveal: (t) => {
      campusRef.current?.setRevealProgress(t);
      // The v2 GLB crown above the campus fades in alongside the reveal
      crownRef.current?.setRevealProgress(t);
    },
    setCoMarkLift: (y) => coMarkRef.current?.setLift(y),
    setEnvDarken: (t) => { envDarken.current = THREE.MathUtils.clamp(t, 0, 1); },
    setDescentProgress: (t) => { descentProgress.current = THREE.MathUtils.clamp(t, 0, 1); },
  }), []);

  // Helper: project an NDC point (x,y in [-1,1]) at a given distance from
  // the camera back into world coordinates. Lets us position descent elements
  // by screen-space anchor + camera distance for true responsiveness.
  const ndcTmp = useMemo(() => new THREE.Vector3(), []);
  const ndcToWorld = (cam: THREE.PerspectiveCamera, ndcX: number, ndcY: number, dist: number) => {
    ndcTmp.set(ndcX, ndcY, 0.5).unproject(cam);
    const dir = ndcTmp.sub(cam.position).normalize();
    return ndcTmp.copy(cam.position).addScaledVector(dir, dist).clone();
  };

  // Drive camera + look-at + fog + descent every frame
  useFrame(() => {
    const d = descentProgress.current; // 0 = aperture pov, 1 = hero pov

    // Descent camera blend: aperture pov (deep, slightly up) → hero pov
    // Once descent is complete, the SpatialScrollSystem-set targetPos
    // takes over (we still lerp toward it, but starting from the hero pov).
    if (d < 0.999) {
      // Aperture pov → hero handover pose. Aperture pov: looking straight.
      const apX = 0,                                 apY = 0.6, apZ = 6.0;
      const heroX = targetPos.current.x,             heroY = targetPos.current.y, heroZ = targetPos.current.z;
      const ease = d * d * (3 - 2 * d); // smoothstep
      camera.position.set(
        THREE.MathUtils.lerp(apX, heroX, ease),
        THREE.MathUtils.lerp(apY, heroY, ease),
        THREE.MathUtils.lerp(apZ, heroZ, ease),
      );
      // Look-at: dead-ahead during descent, lerps to hero look target
      const apLook = new THREE.Vector3(0, 0.6, 0);
      currentLook.current.lerp(
        new THREE.Vector3(
          THREE.MathUtils.lerp(apLook.x, targetLook.current.x, ease),
          THREE.MathUtils.lerp(apLook.y, targetLook.current.y, ease),
          THREE.MathUtils.lerp(apLook.z, targetLook.current.z, ease),
        ),
        0.10,
      );
      camera.lookAt(currentLook.current);
    } else {
      camera.position.lerp(targetPos.current, 0.06);
      currentLook.current.lerp(targetLook.current, 0.06);
      camera.lookAt(currentLook.current);
    }

    // Drive descent visuals
    apertureRef.current?.setProgress(d);
    apertureRef.current?.setOpacity(1 - d);
    holoRef.current?.setProgress(d);
    holoRef.current?.setOpacity(THREE.MathUtils.clamp(1 - d * 1.4, 0, 1));

    // v0.11 — responsive descent placement. Camera looks straight forward at
    // (0, 0.6, 0). The aperture's bright core sits in the UPPER quarter of the
    // frame; the CO mark hologram sits BELOW it but above the "COHESION SYNERGY"
    // boot label so all three read as a vertical stack: aperture core → CO
    // mark → boot label.
    if (d < 0.95) {
      const cam = camera as THREE.PerspectiveCamera;
      const aspect = cam.aspect || 1;
      // FOV-based viewport half-height at a given dist: dist * tan(fov/2)
      const halfH = (dist: number) => dist * Math.tan(THREE.MathUtils.degToRad((cam.fov || 52) * 0.5));

      // Aperture: pushed HIGH so its bright core lands ~22% from top of frame,
      // leaving the lower 60% as the soft violet wash that the CO mark and
      // boot text can sit on top of.
      const apDist = 5.0;
      const apOffsetY = halfH(apDist) * 0.62; // 62% above center → upper quarter
      apertureRef.current?.setWorldPosition?.(0, 0.6 + apOffsetY, 6.0 - apDist);
      // Aperture radius: cover the full viewport width with margin so the
      // vignette edge stays just past the frame.
      const apRadius = 2 * halfH(apDist) * Math.max(1.0, aspect) * 0.70;
      apertureRef.current?.setRadius?.(apRadius);

      // CO mark: positioned BELOW the aperture core but ABOVE the boot text.
      // Boot text is at viewport center (Y=0 NDC). CO mark sits ~18% above
      // center so there's clear separation from the boot label below.
      const coDist = 3.2;
      const coOffsetY = halfH(coDist) * 0.18; // 18% above center
      holoRef.current?.setWorldPosition(0, 0.6 + coOffsetY, 6.0 - coDist);
      // CO unit-fit normalizes to ~1.05 max-dim, so scale s ≈ s units tall.
      // Slightly bigger now that it's not competing with the aperture core.
      const coScale = 2 * halfH(coDist) * (isMobile ? 0.30 : 0.32);
      holoRef.current?.setScale(coScale);
    }

    // Fog tint shift for Act II (only after descent settles)
    if (scene.fog instanceof THREE.FogExp2) {
      // Fog density starts thin during descent (so aperture reads), ramps to
      // base 0.045 by descent-complete, then is modulated by envDarken.
      const baseDensity = THREE.MathUtils.lerp(0.005, 0.045, d);
      fogColor.set(waterColor).lerp(new THREE.Color(darkWaterColor), envDarken.current);
      scene.fog.color.copy(fogColor);
      scene.fog.density = THREE.MathUtils.lerp(baseDensity, 0.085, envDarken.current);
    }

    // Tone-mapping exposure: slight boost during descent (violet glow), then
    // settles to 1.0, then dimmed by envDarken for Act II.
    const descentExposure = THREE.MathUtils.lerp(1.18, 1.0, d);
    gl.toneMappingExposure = THREE.MathUtils.lerp(descentExposure, 0.78, envDarken.current);
  });

  const coMarkPosition: [number, number, number] = [0, -0.4, -1.3];

  return (
    <>
      <color attach="background" args={[isDark ? '#070E1C' : '#0E2A3F']} />
      {/* HDRI envmap drives chrome reflections — no visible sky */}
      {/* v0.10 — bumped env intensity for richer transmission/IOR reflections */}
      <Environment preset="warehouse" background={false} environmentIntensity={1.25} />

      {/* v0.11 — Turrell aperture sits behind the holo CO mark during descent.
         Render order is -50 so it draws before any water/particulate. The
         shader fades to fully transparent as descentProgress → 1, at which
         point the underwater fog + caustics + orbs take over. */}
      <TurrellAperture ref={apertureRef} position={[0, 4.8, 1.8]} radius={5.5} />

      {/* v0.11 — holographic CO glyph in the aperture core. The GLB material
         is overridden with a custom holographic ShaderMaterial (chromatic
         fresnel + scanlines + boot glitch). Dissolves into the underwater
         scene on descent complete. */}
      <HoloCoMark ref={holoRef} position={[0, 2.6, 4.0]} scale={isMobile ? 1.1 : 1.5} />

      <ambientLight intensity={isDark ? 0.20 : 0.35} />

      {/* Hidden warm directional from top-left (sun felt, not seen) */}
      <directionalLight position={[-6, 8, -2]} intensity={1.0} color={'#FFE3B8'} />
      {/* Hidden cool directional from bottom-right (lunar feel) */}
      <directionalLight position={[6, -4, 3]} intensity={0.4} color={'#A8B4D8'} />

      <hemisphereLight args={[isDark ? '#3A4A6A' : '#9FC0E8', '#0B1A2C', 0.45]} />

      {/* Backlight behind the CO mark — rim-lights through iridescence */}
      <pointLight
        position={[0, -0.4, -2.5]}
        intensity={1.8}
        color={'#A8C6FF'}
        distance={6}
      />

      {/* v0.11 — hero underwater scene is fully hidden until descent-complete
         fires. The group is mounted (so resources warm) but visible=false so
         nothing draws and no particles bleed into the aperture frame. */}
      <group visible={worldRevealed}>
        <WaterSurface
          sunDirection={new THREE.Vector3(0.3, 0.85, -0.45).normalize()}
          sunColor={isDark ? '#C7CBE0' : '#FFD9A8'}
          waterColor={waterColor}
        />

        <Caustics y={-0.6} />

        {/* Marine snow drifting in the water column */}
        <Particulate count={isMobile ? 320 : 600} area={14} height={8} tint={isDark ? '#9CB1D8' : '#C6D7F0'} />

        {/* Volumetric light shafts from above (god-rays without a visible sun) */}
        <LightShafts count={isMobile ? 3 : 5} origin={[0, 6, -3]} tint={isDark ? '#A8BCE6' : '#D4E4FF'} />

        {/* v0.11 — PBR ghost layer (v2 GLB) sits just behind the chrome
           seal. Adds a soft pearl-violet halo that catches HDRI light. */}
        <CoMarkPBRGhost
          position={[coMarkPosition[0], coMarkPosition[1], coMarkPosition[2] - 0.4]}
          scale={isMobile ? 0.78 : 1}
        />

        <CoMark3D ref={coMarkRef} position={coMarkPosition} scale={isMobile ? 0.78 : 1} />

        <HologramSplat center={coMarkPosition} />

        <OrbitRingGuide center={coMarkPosition} />

        {ORB_CONFIGS.map((c, i) => (
          <OrbIntelligence
            key={i}
            {...c}
            center={coMarkPosition}
            particleCount={isMobile ? 600 : c.particleCount ?? 1200}
          />
        ))}

        {/* Act II campus — lazy, idle when reveal=0 */}
        <CampusReveal ref={campusRef} settlePosition={[0, -0.4, 0]} />

        {/* v0.11 — v2 GLB constellation crown above the campus at climax.
           Six tumbling CO mark instances on a slow arc that materialize as
           the campus reveal completes. */}
        <CrownPieces
          ref={crownRef}
          center={[0, 6.4, -1.0]}
          radius={isMobile ? 2.6 : 3.6}
          count={isMobile ? 5 : 6}
        />

        {/* v0.10 — SparkJS soft volumetric haze behind the climax act.
           Internally perf-gated (WebGL2 + viewport >= 768 + DPR < 2.5).
           Off mobile entirely. Adds depth to the world without geometry cost. */}
        <SplatAmbient position={[0, 0.4, -3.6]} radius={6.5} active={!isMobile} />
      </group>

      {/* v0.9 — spatial-cinema post stack. Tuned closer to hashgraphvc/ibi.cash:
         heavier bloom on chrome cracks, visible chromatic aberration, deeper
         vignette, slightly stronger film grain. Tone mapping is ACES filmic
         (set on <Canvas> in PersistentWorld) and remains exposure-driven for
         the Act II envDarken transition. */}
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.85}
          radius={0.85}
          luminanceThreshold={0.32}
          luminanceSmoothing={0.32}
          mipmapBlur
        />
        <DepthOfField focusDistance={0.02} focalLength={0.07} bokehScale={2.0} />
        <ChromaticAberration
          offset={new THREE.Vector2(0.0014, 0.0014)}
          radialModulation={false}
          modulationOffset={0}
        />
        <Vignette offset={0.32} darkness={0.62} />
        <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.04} />
      </EffectComposer>
    </>
  );
}
