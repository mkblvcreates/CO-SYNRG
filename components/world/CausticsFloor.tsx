'use client';

/**
 * CausticsFloor — animated voronoi-ish caustic light pattern projected on a
 * large submerged plane. Receives the light from the unseen sun above; the
 * pattern dapples the floor and the tops of the pavilions through additive
 * blending. Replaces the v0.13 CausticsCeiling (which was reading flat).
 *
 * Three layered noise samples — closer to real caustic interference than
 * stock voronoi. Cheap, single pass, no textures required.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorldPos = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uScale;
  uniform float uIntensity;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise21(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float caustics(vec2 uv, float t){
    float n1 = noise21(uv * 3.0  + vec2(t * 0.28, -t * 0.17));
    float n2 = noise21((uv + n1 * 0.22) * 5.2 - vec2(t * 0.12, t * 0.31));
    float n3 = noise21((uv + n2 * 0.18) * 8.0 + vec2(-t * 0.24, t * 0.14));
    // v0.15: balanced — calmer than v0.14 (was 2.4 / -2.2) but readable
    return exp((n1 + n2 + n3) * 1.7 - 2.0);
  }

  void main() {
    vec2 uv = vWorldPos.xz * uScale;
    float c = caustics(uv, uTime * 0.4);
    // distance vignette so floor falls off gracefully
    float r = length(vWorldPos.xz) / 120.0;
    float v = smoothstep(1.0, 0.2, r);
    float a = c * uIntensity * v;
    gl_FragColor = vec4(uColor * c, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

type Props = {
  y?: number;
  size?: number;
  color?: string;
  intensity?: number;
};

export function CausticsFloor({
  y = -3.5,
  size = 240,
  color = '#5DA7C8',
  intensity = 0.22,
}: Props) {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScale: { value: 0.035 },
      uIntensity: { value: intensity },
      uColor: { value: new THREE.Color(color) },
    }),
    [color, intensity]
  );

  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={1}>
      <planeGeometry args={[size, size, 1, 1]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
