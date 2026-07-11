'use client';

import { useMemo, useRef, useImperativeHandle, forwardRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * TurrellAperture — radial-gradient mesh that reads as a James Turrell
 * Aten Reign aperture: deep indigo edge → violet rings → magenta inner
 * → bright white core, ringed by ovoid bands. Animates concentric
 * breathing rings + a slow dissolve from violet → underwater cyan as
 * descent progress 0→1.
 *
 * Rendered as a screen-space billboard sphere in the canvas so it sits
 * behind the wordmark and ahead of the underwater fog during the loader.
 * After descent completes, its opacity is driven to 0 by the outer
 * imperative handle, and the underwater scene takes over.
 */

export interface TurrellApertureHandle {
  setProgress: (t: number) => void;
  setOpacity: (a: number) => void;
  setWorldPosition: (x: number, y: number, z: number) => void;
  setRadius: (r: number) => void;
}

interface Props {
  position?: [number, number, number];
  /** Sphere radius — should fill the FOV at the loader camera distance */
  radius?: number;
}

export const TurrellAperture = forwardRef<TurrellApertureHandle, Props>(function TurrellAperture(
  { position = [0, 0, -3.2], radius = 6.4 },
  ref,
) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const progress = useRef(0);
  const opacity = useRef(1);

  // Per-frame target scale so the plane size stays responsive without
  // re-allocating geometry each frame.
  const targetScale = useRef(1);

  useImperativeHandle(ref, () => ({
    setProgress:      (t) => { progress.current = THREE.MathUtils.clamp(t, 0, 1); },
    setOpacity:       (a) => { opacity.current  = THREE.MathUtils.clamp(a, 0, 1); },
    setWorldPosition: (x, y, z) => { if (meshRef.current) meshRef.current.position.set(x, y, z); },
    setRadius:        (r) => { targetScale.current = r / radius; },
  }), [radius]);

  const uniforms = useMemo(() => ({
    uTime:     { value: 0 },
    uProgress: { value: 0 },
    uOpacity:  { value: 1 },
    // Violet → cyan palette: Turrell deep indigo, violet, magenta, white core
    uColorEdge:    { value: new THREE.Color('#1A0633') },   // deep indigo
    uColorOuter:   { value: new THREE.Color('#4B12B4') },   // violet
    uColorMid:     { value: new THREE.Color('#9E3CFF') },   // electric violet
    uColorInner:   { value: new THREE.Color('#DDB0FF') },   // soft magenta
    uColorCore:    { value: new THREE.Color('#FFFFFF') },   // white aperture
    // Dissolve target — underwater cyan (matches WaterSurface tint)
    uDissolveEdge: { value: new THREE.Color('#03121E') },
    uDissolveMid:  { value: new THREE.Color('#0A2D44') },
    uDissolveCore: { value: new THREE.Color('#A8D6E8') },
  }), []);

  useFrame((state, dt) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += dt;
    // Smooth ramps on progress/opacity so manual jumps don't pop
    const u = matRef.current.uniforms;
    u.uProgress.value = THREE.MathUtils.lerp(u.uProgress.value as number, progress.current, 0.08);
    u.uOpacity.value  = THREE.MathUtils.lerp(u.uOpacity.value  as number, opacity.current,  0.08);
    if (meshRef.current) {
      // Make the plane face the camera each frame so the radial field stays
      // perfectly centered regardless of camera dolly.
      meshRef.current.lookAt(state.camera.position);
      // Smoothly ramp the responsive radius scale
      const s = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale.current, 0.12);
      meshRef.current.scale.setScalar(s);
    }
  });

  // Camera-facing plane sized to cover the FOV at the configured camera
  // distance (camera sits ~5 units from aperture at z=-3.2 → plane at z=-3
  // needs ~16w x 12h to fill the view).
  const planeSize: [number, number] = [radius * 3.4, radius * 2.6];

  return (
    <mesh ref={meshRef} position={position} renderOrder={-50} frustumCulled={false}>
      <planeGeometry args={[planeSize[0], planeSize[1], 1, 1]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        transparent
        side={THREE.DoubleSide}
        vertexShader={/* glsl */`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */`
          precision highp float;
          varying vec2 vUv;
          uniform float uTime;
          uniform float uProgress;
          uniform float uOpacity;
          uniform vec3 uColorEdge;
          uniform vec3 uColorOuter;
          uniform vec3 uColorMid;
          uniform vec3 uColorInner;
          uniform vec3 uColorCore;
          uniform vec3 uDissolveEdge;
          uniform vec3 uDissolveMid;
          uniform vec3 uDissolveCore;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }

          void main() {
            // Elliptical radial distance from center, slight ovoid (Guggenheim look)
            vec2 c = vUv - 0.5;
            c.x *= 1.06;
            c.y *= 0.94;
            float r = length(c) * 1.9; // 0 at center, ~1 at edge of clean aperture

            // BREATHING PULSE — slow 6s cycle, modulates how tight the core sits.
            // Inhale (positive): core widens, gradient softens outward.
            // Exhale (negative): core tightens, edges deepen.
            // Keep amplitude small so it reads as light breathing, not pumping.
            float breath = sin(uTime * 1.05) * 0.5 + 0.5; // 0..1, ~6s
            breath = smoothstep(0.0, 1.0, breath);
            float breathMod = mix(0.92, 1.10, breath); // 0.92x..1.10x core spread

            // Smooth 5-stop violet gradient — white core → violet → deep indigo
            // The breathing modulator stretches the inner stops so the whole
            // field gently expands/contracts in luminance without ring structure.
            vec3 col = uColorCore;
            col = mix(col, uColorInner, smoothstep(0.00 * breathMod, 0.10 * breathMod, r));
            col = mix(col, uColorMid,   smoothstep(0.07 * breathMod, 0.26 * breathMod, r));
            col = mix(col, uColorOuter, smoothstep(0.20 * breathMod, 0.58 * breathMod, r));
            col = mix(col, uColorEdge,  smoothstep(0.55,              0.96,              r));

            // Hot core highlight — small bright disk in center that breathes
            // with the same cycle so the aperture feels alive.
            float core = exp(-pow(r * 8.5, 2.0));
            col += core * 0.55 * (0.78 + 0.22 * breath);

            // Cyan dissolve target (3-stop, broader bands so it reads as water at end)
            vec3 cyan = uDissolveCore;
            cyan = mix(cyan, uDissolveMid,  smoothstep(0.0, 0.45, r));
            cyan = mix(cyan, uDissolveEdge, smoothstep(0.40, 0.95, r));

            col = mix(col, cyan, uProgress);

            // Subtle film grain (much lower than before)
            float g = (hash(vUv * 1024.0 + uTime * 0.04) - 0.5) * 0.018;
            col += g;

            // Outer vignette so the plane edges fall to near-black
            float vig = 1.0 - smoothstep(0.55, 1.05, r);
            col *= 0.18 + 0.82 * vig;

            // Alpha: fully opaque in the radial field, hard fade only past the edge
            float a = uOpacity * (0.20 + 0.80 * vig);

            gl_FragColor = vec4(col, a);
          }
        `}
      />
    </mesh>
  );
});
