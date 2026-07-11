'use client';

/**
 * GodRayShafts — additive tapered cone meshes piercing down from the water
 * surface. NOT volumetric raymarching — additive cones with Fresnel-tapered
 * alpha and noise breakup. This is the ONE place light shafts earn their
 * place: they are the sun penetrating the surface, not noise.
 *
 * Cones taper from wide-at-bottom illusion (we're underwater looking up) by
 * inverting the cylinder — top radius narrow, bottom radius wide.
 *
 * Quiet by default — opacity 0.22, Fresnel power 4.5.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorldPos = w.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uCameraPos;
  uniform float uOpacity;
  uniform float uFresnelPower;
  uniform vec3 uColor;
  uniform float uNoiseScale;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  float hash21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise21(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float worleyish(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p);
    float md = 1.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = vec2(hash21(i + g), hash21(i + g + 17.7));
      vec2 d = g + o - f;
      md = min(md, dot(d, d));
    }
    return sqrt(md);
  }

  void main() {
    vec3 V = normalize(uCameraPos - vWorldPos);
    vec3 N = normalize(vNormal);

    // Fresnel edge — strongest when looking across the cone, not through
    float edge = pow(abs(dot(N, V)), uFresnelPower);

    // Vertical envelope — fade at top + bottom of shaft
    float vert = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));

    // Worley + value noise breakup, scrolling slowly downward (motes drifting through shaft)
    vec2 nuv = vec2(vUv.x * uNoiseScale, vUv.y * uNoiseScale * 1.4 - uTime * 0.05);
    float w = worleyish(nuv);
    float n = noise21(nuv * 2.0);
    float breakup = mix(1.0 - w, n, 0.4);
    breakup = smoothstep(0.05, 0.85, breakup);

    float a = edge * vert * breakup * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }
`;

type ShaftConfig = {
  position: [number, number, number];
  topRadius: number;
  bottomRadius: number;
  height: number;
  tilt?: [number, number, number];
  opacity?: number;
};

const SHAFTS: ShaftConfig[] = [
  { position: [-12, 4, -22], topRadius: 0.8, bottomRadius: 3.2, height: 16, tilt: [0, 0, 0.08], opacity: 0.18 },
  { position: [-3, 4, -38],  topRadius: 0.6, bottomRadius: 2.4, height: 14, tilt: [0, 0, -0.04], opacity: 0.22 },
  { position: [8, 4, -60],   topRadius: 0.7, bottomRadius: 2.8, height: 15, tilt: [0, 0, 0.06], opacity: 0.20 },
  { position: [-9, 4, -76],  topRadius: 0.5, bottomRadius: 2.0, height: 13, tilt: [0, 0, -0.07], opacity: 0.16 },
  { position: [6, 4, -95],   topRadius: 0.8, bottomRadius: 3.0, height: 16, tilt: [0, 0, 0.05], opacity: 0.20 },
];

export function GodRayShafts() {
  return (
    <group>
      {SHAFTS.map((s, i) => (
        <Shaft key={i} {...s} />
      ))}
    </group>
  );
}

function Shaft({ position, topRadius, bottomRadius, height, tilt = [0, 0, 0], opacity = 0.22 }: ShaftConfig) {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCameraPos: { value: new THREE.Vector3() },
      uOpacity: { value: opacity },
      uFresnelPower: { value: 4.5 },
      uColor: { value: new THREE.Color('#cfe8ff') },
      uNoiseScale: { value: 5.0 },
    }),
    [opacity]
  );

  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uCameraPos.value.copy(state.camera.position);
  });

  return (
    <mesh position={position} rotation={tilt}>
      {/* invert so wide end is at bottom — visible from below looks like a beam piercing down */}
      <cylinderGeometry args={[topRadius, bottomRadius, height, 24, 12, true]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
