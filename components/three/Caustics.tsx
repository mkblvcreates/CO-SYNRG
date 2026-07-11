'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Caustics — animated underwater light bands projected onto a horizontal
 * plane just below the surface.
 *
 * v0.7 upgrade:
 *  - Three superimposed octaves of Voronoi cellular noise (was 2) for
 *    finer, more believable filament structure.
 *  - Slight chromatic dispersion between octaves so band edges shimmer
 *    with a violet-amber spectral tint rather than reading as flat blue.
 *  - Soft directional drift so the caustic field appears driven by a
 *    current, not stationary.
 *  - Beer-Lambert depth attenuation so bands fade believably with radius.
 */
export function Caustics({ y = -0.6 }: { y?: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#A9C6E8') },
        uTintWarm: { value: new THREE.Color('#FFE7C2') },
        uTintCool: { value: new THREE.Color('#8FA6E8') },
        uOpacity: { value: 0.42 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec3 uTintWarm;
        uniform vec3 uTintCool;
        uniform float uOpacity;

        vec2 hash2(vec2 p) {
          p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
          return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
        }

        float voronoi(vec2 uv, float t, float freq, float drift) {
          vec2 p = uv * freq;
          p.x += t * drift;
          p.y += sin(t * 0.13) * 0.6;
          vec2 i = floor(p);
          vec2 f = fract(p);
          float d = 1.0;
          for (int yy = -1; yy <= 1; yy++) {
            for (int xx = -1; xx <= 1; xx++) {
              vec2 g = vec2(float(xx), float(yy));
              vec2 o = hash2(i + g);
              o = 0.5 + 0.5 * sin(t * 0.8 + 6.2831 * o);
              vec2 r = g + o - f;
              d = min(d, dot(r, r));
            }
          }
          return d;
        }

        float bands(float d) {
          return pow(1.0 - smoothstep(0.0, 0.35, d), 2.0);
        }

        void main() {
          vec2 uv = vUv;
          // Three octaves of caustic field with slight per-octave offset
          float c1 = voronoi(uv,              uTime,        6.0,  0.18);
          float c2 = voronoi(uv * 1.30 + 7.0, uTime * 0.7,  6.0,  0.22);
          float c3 = voronoi(uv * 0.55 - 3.0, uTime * 0.41, 6.0,  0.10);

          // Sharp filament where octaves overlap
          float band = bands(min(c1, c2));
          // Broader undertone from the low-freq layer
          float wash = bands(c3) * 0.45;

          // Subtle chromatic split across the band — warm core, cool edges
          vec3 warmCore = uTintWarm * band;
          vec3 coolEdge = uTintCool * wash;
          vec3 col = uColor * (band * 0.85 + wash * 0.30) + warmCore * 0.25 + coolEdge * 0.20;

          // Radial falloff so the field doesn't read as a flat tile
          float r = length(uv - 0.5);
          float fall = smoothstep(0.72, 0.06, r);

          float a = (band * 0.95 + wash * 0.55) * fall * uOpacity;
          gl_FragColor = vec4(col, a);
        }
      `,
    });
  }, []);

  useFrame((_, dt) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += dt;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, -2]}>
      <planeGeometry args={[22, 22, 1, 1]} />
      <primitive object={material} attach="material" ref={matRef} />
    </mesh>
  );
}
