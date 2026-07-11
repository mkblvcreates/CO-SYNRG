'use client';

import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OceanSurface } from './OceanSurface';
import { CausticsFloor } from './CausticsFloor';
import { GodRayShafts } from './GodRayShafts';

/**
 * WorldStage v0.14 — submerged firmament.
 *
 * The viewer is suspended inside a deep, lit body of water. Layers, far→near:
 *   1. Volumetric fog        — oceanic depth dissolve
 *   2. DepthBackdrop         — inside-out gradient sphere (abyss → mid → surface rise)
 *   3. HazeSheets            — parallax translucent planes at staggered Z
 *   4. CausticsFloor         — animated voronoi caustics on the deep floor (y = -3.5)
 *   5. GodRayShafts          — additive cone shafts of surface light piercing down
 *   6. OceanSurface          — realistic Gerstner water plane above (y = 14)
 *   7. SuspendedMist         — horizontal mid-band drift
 *
 * Anchor scenes (pavilions, photon globe, light strands) sit INSIDE this stage.
 *
 * Water engine is custom WebGL2 shader stack (see OceanSurface, CausticsFloor,
 * GodRayShafts). No external Water/Water2 helpers — all GLSL is local.
 */

export function WorldStage() {
  return (
    <group>
      {/* Volumetric fog — oceanic depth dissolve.
          Near 6 keeps foreground bright; far 110 lets deep-Z scenes
          (hub at z=-60, campus at z=-104) fade naturally. */}
      <fog attach="fog" args={['#031e2e', 6, 110]} />

      {/* Ambient deep-water bounce */}
      <ambientLight intensity={0.45} color="#0a3a52" />

      {/* High oblique key — surface sun seen from below. Drives caustics + Fresnel. */}
      <directionalLight position={[10, 30, 12]} intensity={1.4} color="#dcefff" />

      {/* Under-light from the deep — cold bounce */}
      <pointLight position={[0, -20, 0]} intensity={0.5} color="#0a5a78" distance={80} />

      <DepthBackdrop />
      <HazeSheets />
      <CausticsFloor y={-3.5} size={240} />
      <GodRayShafts />
      <OceanSurface y={14} size={260} segments={192} />
      <SuspendedMist />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Depth backdrop — inside-out sphere with oceanic vertical gradient.          */
/* -------------------------------------------------------------------------- */

function DepthBackdrop() {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color('#2a7a98') },   // surface rise
      uMid: { value: new THREE.Color('#0a3a52') },   // mid water
      uDeep: { value: new THREE.Color('#02141e') },  // abyss
    }),
    []
  );

  return (
    <mesh scale={[1, 1, 1]}>
      <sphereGeometry args={[200, 32, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorld;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `}
        fragmentShader={`
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uDeep;
          varying vec3 vWorld;
          void main() {
            float h = clamp((vWorld.y + 50.0) / 130.0, 0.0, 1.0);
            vec3 col = mix(uDeep, uMid, smoothstep(0.0, 0.55, h));
            col = mix(col, uTop, smoothstep(0.55, 1.0, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* Haze sheets — translucent planes at multiple Z depths for parallax fog.     */
/* -------------------------------------------------------------------------- */

function HazeSheets() {
  const sheets = useMemo(
    () => [
      { z: -14, opacity: 0.08, color: '#1a6488' },
      { z: -40, opacity: 0.10, color: '#0a4660' },
      { z: -72, opacity: 0.12, color: '#063448' },
      { z: -105, opacity: 0.16, color: '#022838' },
    ],
    []
  );

  return (
    <>
      {sheets.map((s, i) => (
        <mesh key={i} position={[0, 0, s.z]}>
          <planeGeometry args={[260, 140]} />
          <meshBasicMaterial
            color={s.color}
            transparent
            opacity={s.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* SuspendedMist — flat volumetric slab. Sits horizontally in the mid-band.    */
/* High-frequency noise gives fine grain mist, not chunky clouds.              */
/* -------------------------------------------------------------------------- */

function SuspendedMist() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#9fd8ee') },
    }),
    []
  );

  // Drift time via ref-on-render trick is unsafe across SSR; uniform update via
  // a passive useFrame hook is in the local mesh below.
  return <MistSlab uniforms={uniforms} />;
}

function MistSlab({ uniforms }: { uniforms: { uTime: { value: number }; uColor: { value: THREE.Color } } }) {
  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime * 0.04;
  });

  return (
    <mesh position={[0, -2.0, -36]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[180, 140]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
          }
          void main() {
            vec2 p = vUv * 18.0 + vec2(uTime, uTime * 0.3);
            float n = 0.0;
            n += noise(p) * 0.5;
            n += noise(p * 2.1) * 0.25;
            n += noise(p * 4.3) * 0.125;
            float edge = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x)
                       * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
            float a = n * 0.33 * edge;
            gl_FragColor = vec4(uColor, a);
          }
        `}
      />
    </mesh>
  );
}
