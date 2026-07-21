/**
 * COHESION SYNERGY — Dark Entry Backdrop (justoperate-reference landing)
 *
 * The entry gate's environment, pivoted dark: a night field with a
 * ripple-lit grid floor, a disorderly skyline of building silhouettes at
 * the horizon, and a sparse starfield. The grid floor runs the SAME
 * heightfield wave engine as the water everywhere else (WaterSystem) —
 * cursor movement leaves tracer ripples in the grid, click lands a
 * heavier veil-style ripple — so the "trace + reveal" interaction is
 * genuine simulation, not a shader trick.
 *
 * The rotating CO-mark above this reads as dark chrome with indigo/blue
 * reflections (HeaderCoMarkV17's existing lavender+indigo light rig does
 * this automatically against a dark field).
 */
'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Stars, Edges } from '@react-three/drei';
import { WaterSystem, WaterQualityKey } from '@/components/v16/engine/WaterSystem';
import { probeInitialWaterQuality } from '@/lib/v16/capabilityProbe';

// Moonlit night — dark, but lifted enough that the dark-chrome CO-mark
// and the skyline still read against it.
const NIGHT = '#111830';

const GRID_VERT = /* glsl */ `
  uniform sampler2D uHeight;
  uniform float uDisp;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    float h = texture2D(uHeight, uv).r;
    vec3 p = position + normal * h * uDisp;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GRID_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uHeightRipple;
  uniform vec3 uLineColor;
  uniform vec3 uGlowColor;
  uniform vec3 uCursorWorld;   // cursor's raycast point ON the ground
  uniform float uCursorActive;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    // Anti-aliased world-space grid lines
    vec2 coord = vWorldPos.xz * 0.55;
    vec2 g = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float line = 1.0 - min(min(g.x, g.y), 1.0);

    // Ripple lighting — wave height brightens lines near disturbances,
    // so cursor wake and click ripples read as light moving through the
    // grid. Height is exactly zero on calm water, so the floor idles dark.
    float h = texture2D(uHeightRipple, vUv).r;
    float ripple = clamp(abs(h) * 14.0, 0.0, 1.1);

    // Distance fade toward the horizon
    float dist = length(vWorldPos.xz);
    float fade = 1.0 - smoothstep(14.0, 70.0, dist);

    // WORLD-SPACE cursor pool — a soft glow lying ON the ground at the
    // cursor's raycast point, so perspective renders it as an ellipse
    // that shrinks with distance (justoperate reference), rather than a
    // flat screen-space circle pasted over the scene.
    float cDist = length(vWorldPos.xz - uCursorWorld.xz);
    float pool = exp(-cDist * cDist * 0.9) * uCursorActive;

    // Moonlit substrate — a deep navy field; the grid is a whisper until
    // the cursor pool or a ripple passes over it (justoperate reference).
    vec3 base = vec3(0.043, 0.052, 0.094);
    vec3 col = base;
    col += uLineColor * line * (0.10 + ripple * 0.5 + pool * 1.5) * fade;
    // The pool and echo rings glow across cell interiors too, not just on
    // the lines — light lying on the ground, liquid and veil-like.
    col += uGlowColor * ripple * 0.14 * fade;
    col += uGlowColor * pool * 0.55 * fade;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function GridRippleSurface({ system }: { system: WaterSystem }) {
  const { gl, camera } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null!);
  const prevUv = useRef(new THREE.Vector2(0.5, 0.5));
  const cursorActiveRef = useRef(0);
  const idleFramesRef = useRef(0);
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  // Cursor's raycast point on the ground plane, eased so the pool glides
  // across the floor rather than snapping (justoperate's liquid feel).
  const cursorWorld = useRef(new THREE.Vector3(0, 0, 0));
  const cursorTarget = useRef(new THREE.Vector3(0, 0, 0));
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const groundPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GRID_VERT,
        fragmentShader: GRID_FRAG,
        uniforms: {
          uHeight: { value: system.heightTexture() },
          uHeightRipple: { value: system.heightTexture() },
          uDisp: { value: 0.18 },
          uLineColor: { value: new THREE.Color('#3D5BFF') },
          uGlowColor: { value: new THREE.Color('#8FB4D9') },
          uCursorWorld: { value: new THREE.Vector3() },
          uCursorActive: { value: 0 },
        },
      }),
    [system]
  );

  useFrame((state, dt) => {
    system.step(gl, dt);
    if (!matRef.current) return;
    matRef.current.uniforms.uHeight.value = system.heightTexture();
    matRef.current.uniforms.uHeightRipple.value = system.heightTexture();

    // Raycast the cursor onto the ground plane — the pool lives in world
    // space, so perspective flattens it into an ellipse as it recedes.
    raycaster.setFromCamera(state.pointer, camera);
    if (raycaster.ray.intersectPlane(groundPlane, hit)) {
      cursorTarget.current.copy(hit);
    }
    cursorWorld.current.lerp(cursorTarget.current, Math.min(1, dt * 6));
    matRef.current.uniforms.uCursorWorld.value.copy(cursorWorld.current);

    // The pool is always present on the ground (the reference keeps its
    // light pool lit at all times) — it just eases in on first paint.
    cursorActiveRef.current += (1 - cursorActiveRef.current) * Math.min(1, dt * 2);
    matRef.current.uniforms.uCursorActive.value = cursorActiveRef.current;
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      ref={(m) => {
        if (m) matRef.current = (m as THREE.Mesh).material as THREE.ShaderMaterial;
      }}
      onPointerMove={(e) => {
        const uv = e.uv;
        if (!uv) return;
        // Wake — a faint drop wherever the cursor sweeps the ground,
        // throttled by travel distance so slow drift doesn't spam the sim.
        if (prevUv.current.distanceTo(uv as THREE.Vector2) > 0.006) {
          system.injectDrop(gl, uv.x, uv.y, 0.009, 0.13);
          prevUv.current.copy(uv as THREE.Vector2);
        }
      }}
      onPointerDown={(e) => {
        const uv = e.uv;
        if (!uv) return;
        // "Click — it answers": one clearly felt echo ripple that expands
        // through the grid as a liquid circle of light
        system.injectDrop(gl, uv.x, uv.y, 0.065, 1.35);
      }}
    >
      <planeGeometry args={[160, 160, 200, 200]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/** Disorderly skyline — dark boxes scattered around the horizon ring,
 * rimmed faintly by the indigo point light. */
function Silhouettes() {
  const boxes = useMemo(() => {
    const rng = (seed: number) => {
      // deterministic pseudo-random so SSR/CSR agree and re-renders are stable
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const out: { pos: [number, number, number]; scale: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + rng(i) * 0.4;
      const r = 26 + rng(i + 50) * 26;
      const h = 2 + rng(i + 100) * 9;
      out.push({
        pos: [Math.cos(a) * r, h / 2 - 0.05, Math.sin(a) * r],
        scale: [1.2 + rng(i + 150) * 3.4, h, 1.2 + rng(i + 200) * 3],
        rot: rng(i + 250) * Math.PI,
      });
    }
    return out;
  }, []);

  return (
    <group>
      {boxes.map((b, i) => (
        <mesh key={i} position={b.pos} scale={b.scale} rotation={[0, b.rot, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#0E1530" roughness={0.9} metalness={0.1} />
          {/* Wireframe outline in the grid's own blue so the skyline reads
              as part of the same field, not a separate layer */}
          <Edges color="#3D5BFF" threshold={15} />
        </mesh>
      ))}
    </group>
  );
}

export function DarkEntryBackdrop() {
  const [initialQuality] = useState<WaterQualityKey>(() => probeInitialWaterQuality());
  const system = useMemo(() => new WaterSystem(initialQuality, 0.9985), [initialQuality]);

  useEffect(() => {
    return () => system.dispose();
  }, [system]);

  return (
    <div aria-hidden style={{ position: 'fixed', inset: 0, zIndex: 0, background: NIGHT }}>
      <Canvas
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          outputColorSpace: THREE.SRGBColorSpace as any,
        }}
        camera={{ position: [0, 2.6, 9], fov: 44, near: 0.1, far: 240 }}
        dpr={[1, 1.5]}
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        <color attach="background" args={[NIGHT]} />
        <fogExp2 attach="fog" args={[NIGHT, 0.016]} />
        {/* Moonlit rig — cool overhead moon + indigo horizon wash, bright
            enough that the dark-chrome CO-mark reads clearly */}
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 6, 4]} intensity={1.15} color="#C6D2EE" />
        <pointLight position={[0, 1.2, -14]} intensity={2.8} color="#0333FF" distance={70} />
        <Suspense fallback={null}>
          <Stars radius={90} depth={40} count={1400} factor={2.6} saturation={0} fade speed={0.6} />
          <Silhouettes />
          <GridRippleSurface system={system} />
        </Suspense>
      </Canvas>

      {/* CRT-like grain + scanlines over the scene (justoperate reference).
          Animated film grain via an SVG turbulence tile that drifts, plus
          faint horizontal scanlines and a very subtle flicker. */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
@keyframes crt-grain-shift { 0%{transform:translate(0,0)} 25%{transform:translate(-4%,2%)} 50%{transform:translate(3%,-3%)} 75%{transform:translate(-2%,4%)} 100%{transform:translate(0,0)} }
@keyframes crt-flicker { 0%,100%{opacity:0.5} 50%{opacity:0.62} }`,
        }}
      />
      {/* Fine film grain only — no scanlines. Dense and low-contrast so it
          reads as photographic texture over the night field. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: '-8%',
          pointerEvents: 'none',
          // Overlay blend keeps the noise as TEXTURE over the night field —
          // drawn normally it would wash the whole scene lighter.
          mixBlendMode: 'overlay',
          opacity: 0.55,
          animation: 'crt-grain-shift 0.7s steps(4) infinite, crt-flicker 5s ease-in-out infinite',
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
