/**
 * COHESION SYNERGY v0.19 — White System Environment
 *
 * v0.17 was a deep underwater firmament with a sun disk + godrays over a
 * violet-teal water column. v0.19 replaces that with the Turrell-veil
 * White System field:
 *
 *   • Sky dome  → pure white (--void) with an almost-invisible lavender
 *                 wash near the horizon (–> ceiling). NO sun disk. NO
 *                 godrays. NO glow.
 *   • Fog       → very light, near-white, so distant geometry fades into
 *                 the paper instead of the darkness.
 *   • Lighting  → neutral daylight-cool: ambient + directional at low
 *                 tone. No warm amber key.
 *
 * The scene must remain composed and instrumental, not spectacular.
 */
'use client';
import { useMemo } from 'react';
import * as THREE from 'three';

export function EnvironmentV17() {
  const skyGeo = useMemo(() => new THREE.SphereGeometry(140, 48, 24), []);
  const skyMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uVoid: { value: new THREE.Color('#FFFFFF') },      // paper white
        uWash: { value: new THREE.Color('#B3B2DA') },      // lavender veil
        uSubstrate: { value: new THREE.Color('#F2F1F5') }, // near-white lavender substrate at horizon
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform vec3 uVoid;
        uniform vec3 uWash;
        uniform vec3 uSubstrate;
        void main() {
          float h = vDir.y;
          // Ceiling → pure paper white. Horizon → subtle lavender wash.
          // Floor → very faint deeper substrate so the water plane feels
          // seated rather than floating in nothing.
          vec3 c1 = mix(uSubstrate, uVoid, smoothstep(-0.1, 0.65, h));
          // Turrell veil wash near the mid-band — 5-8% intensity only
          float veilBand = smoothstep(-0.05, 0.28, h) * (1.0 - smoothstep(0.28, 0.85, h));
          vec3 col = mix(c1, uWash, veilBand * 0.06);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  return (
    <>
      <mesh geometry={skyGeo} material={skyMat} />
      {/* Very light near-white fog so distant geometry fades into paper */}
      <fogExp2 attach="fog" args={['#F5F4F8', 0.018]} />
      {/* Neutral daylight-cool ambient — no warm amber */}
      <ambientLight intensity={0.85} color={'#F5F4F8'} />
      {/* Directional key — cool, top-front, low warmth */}
      <directionalLight
        position={[6, 18, 8]}
        intensity={0.85}
        color={'#EEEDF5'}
        castShadow={false}
      />
      {/* Subtle lavender fill from below to unify the veil */}
      <pointLight
        position={[0, 1.4, 0]}
        intensity={0.35}
        color={'#B3B2DA'}
        distance={22}
      />
    </>
  );
}
