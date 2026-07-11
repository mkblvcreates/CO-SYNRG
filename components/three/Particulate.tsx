'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Particulate — marine-snow / fine silt drifting in the water column.
 *
 * Adds the missing tactile detail that makes water read as a real
 * medium rather than a flat-colored void. ~600 sprite points slowly
 * drifting downward and oscillating laterally, with depth-based size
 * and alpha falloff.
 */
export function Particulate({
  count = 600,
  area = 14,
  height = 8,
  tint = '#C6D7F0',
}: {
  count?: number;
  area?: number;
  height?: number;
  tint?: string;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * area;
      positions[i * 3 + 1] = (Math.random() - 0.5) * height;
      positions[i * 3 + 2] = (Math.random() - 0.5) * area;
      seeds[i * 3 + 0] = Math.random();
      seeds[i * 3 + 1] = Math.random();
      seeds[i * 3 + 2] = Math.random();
    }
    return { positions, seeds };
  }, [count, area, height]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));
    return g;
  }, [positions, seeds]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color(tint) },
        uHeight: { value: height },
      },
      vertexShader: /* glsl */ `
        precision highp float;
        attribute vec3 seed;
        uniform float uTime;
        uniform float uHeight;
        varying float vAlpha;
        void main() {
          // Slow downward drift, wrap modulo height
          float drop = mod(position.y - uTime * (0.05 + seed.x * 0.06), uHeight) - uHeight * 0.5;
          // Lateral oscillation
          float ox = sin(uTime * 0.4 + seed.y * 6.28) * 0.18;
          float oz = cos(uTime * 0.35 + seed.z * 6.28) * 0.18;
          vec3 pos = vec3(position.x + ox, drop, position.z + oz);
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float dist = -mvPosition.z;
          gl_PointSize = clamp((1.2 + 1.6 * seed.x) * 60.0 / max(0.5, dist), 0.6, 3.2);
          // Closer particles brighter, edges fade
          vAlpha = (0.10 + 0.25 * seed.y) * smoothstep(20.0, 2.0, dist);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uTint;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          float a = smoothstep(0.5, 0.05, d) * vAlpha;
          gl_FragColor = vec4(uTint, a);
        }
      `,
    });
  }, [tint, height]);

  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points geometry={geometry}>
      <primitive ref={matRef} object={material} attach="material" />
    </points>
  );
}
