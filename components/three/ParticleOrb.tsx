'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * ParticleOrb — breathing, pulsating WebGL particle cluster.
 *
 * Reusable energy orb built from ~280 GPU points orbiting a center, with
 * sine-modulated radius + alpha so the whole orb feels like it inhales and
 * exhales. Used for advisor portraits and section glyphs. NOT a CSS gradient.
 *
 * Tints are passed in as a hex string and converted to a THREE.Color.
 *
 * NOTE: Renders inside a parent <Canvas>. For use in HTML cards, wrap in
 * <ParticleOrbCard /> which mounts its own offscreen <Canvas>.
 */

interface Props {
  tint?: string;
  count?: number;
  radius?: number;
  /** Seconds per breath (radius/alpha modulation). */
  breathPeriod?: number;
  /** Spin period in seconds. */
  spinPeriod?: number;
  /** Multiplier on the base alpha (0..1). */
  intensity?: number;
}

export function ParticleOrb({
  tint = '#7FB3FF',
  count = 280,
  radius = 0.42,
  breathPeriod = 5.6,
  spinPeriod = 24,
  intensity = 1.0,
}: Props) {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3); // theta, phi, radial seed (0..1)
    for (let i = 0; i < count; i++) {
      // Bias toward shell with some interior haze
      const r = Math.pow(Math.random(), 0.32);
      // Even surface distribution (golden-ratio sphere point picking)
      const phi = Math.acos(1 - 2 * (i + 0.5) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.sin(phi) * Math.sin(theta);
      const z = Math.cos(phi);
      positions[i * 3 + 0] = x * r;
      positions[i * 3 + 1] = y * r;
      positions[i * 3 + 2] = z * r;
      seeds[i * 3 + 0] = theta;
      seeds[i * 3 + 1] = phi;
      seeds[i * 3 + 2] = Math.random();
    }
    return { positions, seeds };
  }, [count]);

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
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRadius: { value: radius },
        uBreathPeriod: { value: breathPeriod },
        uSpinPeriod: { value: spinPeriod },
        uTint: { value: new THREE.Color(tint) },
        uIntensity: { value: intensity },
      },
      vertexShader: /* glsl */ `
        precision highp float;
        attribute vec3 seed;
        uniform float uTime;
        uniform float uRadius;
        uniform float uBreathPeriod;
        uniform float uSpinPeriod;
        varying float vAlpha;

        mat3 rotY(float a){
          float c = cos(a); float s = sin(a);
          return mat3(c,0.,-s, 0.,1.,0., s,0.,c);
        }

        void main() {
          // breathing radius
          float breath = 1.0 + 0.10 * sin((uTime / uBreathPeriod) * 6.2831 + seed.z * 6.2831);
          // gentle wobble per-point so the shell doesn't pulse in lockstep
          float wobble = 0.04 * sin(uTime * 1.4 + seed.x * 6.0);
          vec3 pos = position * (breath + wobble) * uRadius / 0.42;

          // global slow spin
          float spin = (uTime / uSpinPeriod) * 6.2831;
          pos = rotY(spin) * pos;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          // point size: scale with distance to camera + breath
          float dist = -mvPosition.z;
          float sz = (2.6 + 1.6 * sin(uTime * 0.9 + seed.z * 9.0)) * (1.0 / max(0.1, dist));
          gl_PointSize = clamp(sz * 90.0, 1.5, 6.0);

          // alpha modulation per-point — breathes with offset seed
          float a = 0.55 + 0.45 * sin((uTime / uBreathPeriod) * 6.2831 + seed.z * 6.2831);
          // shell points brighter than interior
          float shellBoost = smoothstep(0.18, 0.42, length(position));
          vAlpha = a * (0.55 + 0.45 * shellBoost);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uTint;
        uniform float uIntensity;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          // soft disc with hot core
          float core = smoothstep(0.5, 0.0, d);
          float halo = smoothstep(0.5, 0.18, d);
          float a = (core * 0.9 + halo * 0.35) * vAlpha * uIntensity;
          vec3 c = mix(uTint, vec3(1.0), core * 0.6);
          gl_FragColor = vec4(c, a);
        }
      `,
    });
  }, [tint, radius, breathPeriod, spinPeriod, intensity]);

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <primitive ref={matRef} object={material} attach="material" />
    </points>
  );
}
