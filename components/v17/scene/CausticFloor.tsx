/**
 * COHESION SYNERGY v0.17 — Caustic Floor
 *
 * A horizontal disc beneath the pod campus that receives projected
 * caustic light. The fragment shader samples the water normal texture
 * directly above and computes a caustic intensity via dual-octave
 * noise + sun-direction modulation. Acts as a soft "godrays catch"
 * surface in addition to the pod base discs.
 *
 * Pure WebGL2 — no postprocess pass required.
 */
'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { WaterSystem } from '@/components/v16/engine/WaterSystem';

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uNormalTex;
  uniform vec3 uSunColor;
  uniform vec3 uSun;
  uniform vec3 uCam;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0,0.0));
    float c = hash(i + vec2(0.0,1.0));
    float d = hash(i + vec2(1.0,1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
  }

  void main() {
    // Sample water normal at floor UV (water plane spans same xz)
    vec2 wuv = vUv;
    vec3 nEnc = texture2D(uNormalTex, wuv).xyz * 2.0 - 1.0;
    vec3 N = normalize(nEnc.xzy);

    // Caustic intensity — two octaves of perturbed noise, modulated by sun
    float c1 = noise(vUv * 20.0 + N.xz * 6.0 + uTime * 0.16);
    float c2 = noise(vUv * 42.0 - N.xz * 9.0 - uTime * 0.22);
    float caustic = pow(max(c1 * c2 * 1.8, 0.0), 2.6);

    // Distance fade so the disc edges don't show
    vec2 center = vUv - 0.5;
    float r = length(center) * 2.0;
    float edge = 1.0 - smoothstep(0.7, 1.0, r);

    // v0.19 — White System floor. Ambient is a very light paper substrate;
    // caustics stamp darker graphite bands instead of warm sun light.
    vec3 ambient = vec3(0.94, 0.93, 0.96); // near-paper substrate
    // Caustic is subtractive against paper: darker where ripple crests
    // focus, lighter where troughs spread. Multiply keeps floor pale.
    float ink = caustic * uIntensity * edge;
    vec3 col = ambient - uSunColor * ink * 0.32;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function CausticFloor({ system }: { system: WaterSystem }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const material = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uNormalTex: { value: system.normalTexture() },
        // v0.19 — lavender-graphite ink for caustic ripple bands, not warm sun
        uSunColor: { value: new THREE.Color('#3B3B4A') },
        uSun: { value: new THREE.Vector3(0.35, 1.0, 0.25).normalize() },
        uCam: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uIntensity: { value: 0.75 },
      },
    });
    return m;
  }, [system]);

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uNormalTex.value = system.normalTexture();
      matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -2.42, 0]}
      ref={(m) => {
        if (m) matRef.current = (m as THREE.Mesh).material as THREE.ShaderMaterial;
      }}
    >
      <circleGeometry args={[22, 96]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
