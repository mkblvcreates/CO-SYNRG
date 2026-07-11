'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * HologramSplat — ancient-futurism hologram envelope wrapped around the CO mark.
 *
 * Implementation note: the upstream brief asked for a Spark JS gaussian-splat
 * mesh as the photoreal hologram core, with a Three.js Points "ancient artifact
 * dust" aura behind it. Spark v2 requires Three.js r179+ (we're pinned to
 * r169 for @react-three/fiber@8 compatibility), and Spark v0.1.x ships WASM
 * with a webpack-incompatible asset-module config. Both routes broke the
 * Next.js build. Per the brief, the Points-cloud fallback delivers the same
 * visual outcome (soft round additive gaussian-style splats, ~3000 points,
 * iridescent indigo→ivory) with a far simpler integration, so this component
 * is the Points-only path. Swapping back to Spark is a one-file change once
 * the Three.js / R3F upgrade lands.
 *
 * Two layered shells compose the envelope:
 *
 * 1. INNER core shell — denser, smaller-radius cloud (~1500 pts at radius 1.2,
 *    tube 0.28) that reads as the photoreal "hologram core."
 *
 * 2. OUTER aura shell — sparser, larger-radius cloud (~1500 pts at radius 1.6,
 *    tube 0.4) that reads as the "ancient artifact dust."
 *
 * Both share the slow Y (90s) + Z (140s) rotation pacing, out of phase, so
 * the envelope drifts like an ancient hologram artifact around the mark.
 *
 * The shells live in true 3D space (full toroidal cloud, not a billboard) so
 * points sit BETWEEN the camera and the CO mark at some moments and BEHIND
 * it at others — this is what makes the chrome read as wrapped in a hologram.
 *
 * Mobile guardrails per polish brief: viewport < 768px halves point counts
 * and scales the shells down 0.75×.
 */
export function HologramSplat({
  center = [0, -0.4, -1.3] as [number, number, number],
}: {
  center?: [number, number, number];
}) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const mobileScale = isMobile ? 0.75 : 1.0;
  const corePoints = isMobile ? 600 : 1500;
  const auraPoints = isMobile ? 600 : 1500;

  return (
    <>
      <HologramShell
        center={center}
        shellRadius={1.2 * mobileScale}
        tubeRadius={0.28 * mobileScale}
        pointCount={corePoints}
        sizeMin={0.05}
        sizeMax={0.10}
        opacity={0.18}
        colorBiasIvory={0.6}
      />
      <HologramShell
        center={center}
        shellRadius={1.6 * mobileScale}
        tubeRadius={0.4 * mobileScale}
        pointCount={auraPoints}
        sizeMin={0.04}
        sizeMax={0.12}
        opacity={0.12}
        colorBiasIvory={0.35}
      />
    </>
  );
}

function HologramShell({
  center,
  shellRadius,
  tubeRadius,
  pointCount,
  sizeMin,
  sizeMax,
  opacity,
  colorBiasIvory,
}: {
  center: [number, number, number];
  shellRadius: number;
  tubeRadius: number;
  pointCount: number;
  sizeMin: number;
  sizeMax: number;
  opacity: number;
  colorBiasIvory: number;
}) {
  const group = useRef<THREE.Group>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(pointCount * 3);
    const colors = new Float32Array(pointCount * 3);
    const sizes = new Float32Array(pointCount);

    const indigo = new THREE.Color('#6E8AFF');
    const ivory = new THREE.Color('#F0F2FF');
    const tmp = new THREE.Color();

    for (let i = 0; i < pointCount; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const tr = tubeRadius * (0.65 + Math.random() * 0.55);
      const cu = Math.cos(u);
      const su = Math.sin(u);
      const cv = Math.cos(v);
      const sv = Math.sin(v);
      positions[i * 3]     = (shellRadius + tr * cv) * cu;
      positions[i * 3 + 1] = (shellRadius + tr * cv) * su;
      positions[i * 3 + 2] = tr * sv;

      sizes[i] = sizeMin + Math.random() * (sizeMax - sizeMin);

      // Iridescent blend — bias toward ivory by colorBiasIvory amount
      const mix = Math.random() * (1.0 - colorBiasIvory) + colorBiasIvory;
      tmp.copy(indigo).lerp(ivory, mix);
      colors[i * 3]     = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: {
        uOpacity: { value: opacity },
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1,
        },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * 320.0 * uPixelRatio / -mv.z;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec3 vColor;
        uniform float uOpacity;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float r2 = dot(p, p);
          float a = exp(-r2 * 18.0);
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor, a * uOpacity);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [pointCount, shellRadius, tubeRadius, sizeMin, sizeMax, opacity, colorBiasIvory]);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = (t / 90) * Math.PI * 2;
    group.current.rotation.z = (t / 140) * Math.PI * 2;
  });

  return (
    <group ref={group} position={center} rotation={[Math.PI / 2, 0, 0]}>
      <points geometry={geometry} material={material} />
    </group>
  );
}
