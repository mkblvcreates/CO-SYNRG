'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * LightShafts — god rays / volumetric light cones angling down from
 * the surface. Implemented as a small set of soft additive cones so we
 * don't need a post-processing GodRays pass (which requires a visible
 * sun source — banned in this scene).
 *
 * The shafts pulse very gently with time so they don't read as static
 * geometry, and they have a strong falloff at the bottom so they look
 * like they're hitting the substrate.
 */
export function LightShafts({
  count = 5,
  origin = [0, 6, -3] as [number, number, number],
  tint = '#CFE2FF',
}: {
  count?: number;
  origin?: [number, number, number];
  tint?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const mats = useRef<THREE.ShaderMaterial[]>([]);

  const shaftMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color(tint) },
        uOpacity: { value: 0.14 },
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
        uniform vec3 uTint;
        uniform float uOpacity;
        void main() {
          float cx = abs(vUv.x - 0.5) * 2.0;
          float edge = pow(1.0 - cx, 1.8);
          // Vertical falloff — bright at top, dim at bottom
          float depth = pow(1.0 - vUv.y, 1.2);
          // Subtle flicker
          float flick = 0.85 + 0.15 * sin(uTime * 0.6 + vUv.y * 4.0);
          float a = edge * depth * flick * uOpacity;
          gl_FragColor = vec4(uTint, a);
        }
      `,
    });
  }, [tint]);

  // Build N cones angled outward from the origin
  const shafts = useMemo(() => {
    const arr: { pos: [number, number, number]; rot: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.3;
      const r = 1.2 + Math.random() * 0.6;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 2.0;
      // Slight outward tilt
      arr.push({
        pos: [origin[0] + x, origin[1], origin[2] + z],
        rot: [Math.cos(a) * 0.08, a * 0.3, Math.sin(a) * 0.08],
        scale: 0.85 + Math.random() * 0.4,
      });
    }
    return arr;
  }, [count, origin]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    mats.current.forEach((m) => {
      if (m) m.uniforms.uTime.value = t;
    });
  });

  return (
    <group ref={groupRef}>
      {shafts.map((s, i) => {
        // Each shaft = an upside-down plane tapered via UV
        // Width 1.4 at top, narrowing toward bottom is handled in shader
        return (
          <mesh key={i} position={s.pos} rotation={s.rot} scale={s.scale}>
            <planeGeometry args={[1.4, 9, 1, 1]} />
            <primitive
              object={shaftMaterial.clone()}
              attach="material"
              ref={(m: THREE.ShaderMaterial) => {
                if (m) mats.current[i] = m;
              }}
            />
          </mesh>
        );
      })}
    </group>
  );
}
