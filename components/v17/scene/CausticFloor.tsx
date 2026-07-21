/**
 * COHESION SYNERGY v0.28 — Caustic Floor (landing page only)
 *
 * A horizontal disc beneath the water surface that receives projected
 * caustic light, so the fluid ripple simulation reads as visibly moving
 * light on a floor beneath it — not just a shaded surface. The fragment
 * shader samples the water's own normal texture (dual-octave noise +
 * sun-direction modulation) for the caustic pattern, so it's driven by
 * the same live heightfield physics as the surface above it.
 *
 * Mouse-reactive: a screen-space cursor glow (same language as
 * WaterSurfaceV17's uPointer/uPointerActive) brightens the floor near
 * the cursor, on top of the caustic pattern already reacting indirectly
 * through the shared ripple simulation.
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
  uniform vec2 uRes;
  uniform vec2 uPointer;
  uniform float uPointerActive;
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

    // White System floor. Ambient is a very light paper substrate;
    // caustics stamp darker graphite bands instead of warm sun light.
    vec3 ambient = vec3(0.94, 0.93, 0.96); // near-paper substrate
    float ink = caustic * uIntensity * edge;
    vec3 col = ambient - uSunColor * ink * 0.32;

    // Cursor-reactive glow — same screen-space language as the water
    // surface above, so the floor visibly brightens near the pointer.
    vec2 screenUV = gl_FragCoord.xy / uRes;
    float pDist = distance(screenUV, uPointer);
    float pGlow = exp(-pDist * pDist * 16.0) * uPointerActive * edge;
    col = mix(col, uSunColor, pGlow * 0.4);
    col += uSunColor * pGlow * 0.22;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function CausticFloor({ system }: { system: WaterSystem }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);
  const pointerActiveRef = useRef(0);
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  const idleFramesRef = useRef(0);

  const material = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uNormalTex: { value: system.normalTexture() },
        // lavender-graphite ink for caustic ripple bands, not warm sun
        uSunColor: { value: new THREE.Color('#3B3B4A') },
        uSun: { value: new THREE.Vector3(0.35, 1.0, 0.25).normalize() },
        uCam: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uIntensity: { value: 0.75 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerActive: { value: 0 },
      },
    });
    return m;
  }, [system]);

  useFrame((state, dt) => {
    if (matRef.current) {
      matRef.current.uniforms.uNormalTex.value = system.normalTexture();
      matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();

      const size = state.size;
      const dpr = state.viewport.dpr;
      matRef.current.uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
      const uvX = state.pointer.x * 0.5 + 0.5;
      const uvY = state.pointer.y * 0.5 + 0.5;
      matRef.current.uniforms.uPointer.value.set(uvX, uvY);
      const moved = prevPointer.current.distanceTo(state.pointer) > 0.0005;
      prevPointer.current.copy(state.pointer);
      idleFramesRef.current = moved ? 0 : idleFramesRef.current + 1;
      const target = idleFramesRef.current < 90 ? 1 : 0;
      pointerActiveRef.current += (target - pointerActiveRef.current) * Math.min(1, dt * 3);
      matRef.current.uniforms.uPointerActive.value = pointerActiveRef.current;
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
