/**
 * COHESION SYNERGY v0.16 — WaterSurface
 *
 * R3F mesh consuming the WaterSystem heightfield + normal texture.
 * Vertex shader displaces a high-tesselation plane by heightfield;
 * fragment shader composes deep-water gradient + normal-based specular
 * + subtle caustic banding driven by simulation normals.
 *
 * Pointer events inject ripples back into the WaterSystem.
 */
'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WaterSystem, WaterQualityKey } from '../engine/WaterSystem';
import { useWorld } from '@/lib/v16/store';

const VERT = /* glsl */ `
  uniform sampler2D uHeight;
  uniform sampler2D uNormalTex;
  uniform float uDisp;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;
  void main() {
    vUv = uv;
    float h = texture2D(uHeight, uv).r;
    vHeight = h;
    vec3 displaced = position + vec3(0.0, 0.0, h * uDisp);
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    vec3 nEnc = texture2D(uNormalTex, uv).xyz * 2.0 - 1.0;
    vNormal = normalize(mat3(modelMatrix) * nEnc.xzy);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform vec3  uDeep;
  uniform vec3  uShallow;
  uniform vec3  uSun;
  uniform vec3  uSunColor;
  uniform vec3  uCam;
  uniform float uTime;
  uniform float uCaustic;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCam - vWorldPos);
    vec3 L = normalize(uSun);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.5);
    float spec = pow(max(dot(reflect(-L, N), V), 0.0), 60.0);
    float depthMix = clamp(vHeight * 4.0 + 0.5, 0.0, 1.0);
    vec3 base = mix(uDeep, uShallow, depthMix);
    // Subtle caustic banding from heightfield + time
    float c = 0.5 + 0.5 * sin((vUv.x + vUv.y) * 22.0 + uTime * 0.6 + vHeight * 14.0);
    c *= 0.5 + 0.5 * sin((vUv.x - vUv.y) * 18.0 - uTime * 0.4);
    vec3 col = base + uSunColor * spec * 0.9;
    col += uSunColor * c * uCaustic * smoothstep(0.0, 1.0, depthMix);
    col += uSunColor * fres * 0.18;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function WaterSurface({ system }: { system: WaterSystem }) {
  const gl = useThree((s) => s.gl) as THREE.WebGLRenderer;
  const camera = useThree((s) => s.camera);
  const meshRef = useRef<THREE.Mesh>(null!);
  const matRef = useRef<THREE.ShaderMaterial>(null!);
  const waterQuality = useWorld((s) => s.waterQuality);

  const material = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uHeight: { value: system.heightTexture() },
        uNormalTex: { value: system.normalTexture() },
        uDisp: { value: 0.25 },
        uDeep: { value: new THREE.Color('#01151c') },
        uShallow: { value: new THREE.Color('#1a4a52') },
        uSun: { value: new THREE.Vector3(0.4, 1.0, 0.2).normalize() },
        uSunColor: { value: new THREE.Color('#e9d9b6') },
        uCam: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uCaustic: { value: 0.18 },
      },
      transparent: false,
    });
    return m;
  }, [system]);

  useEffect(() => {
    matRef.current = material;
  }, [material]);

  // Sync quality changes to engine
  useEffect(() => {
    system.setQuality(waterQuality as WaterQualityKey);
  }, [waterQuality, system]);

  // Initial seed ripple so the surface isn't dead-flat
  useEffect(() => {
    let cancelled = false;
    const seed = () => {
      if (cancelled) return;
      system.injectDrop(gl, 0.5 + (Math.random() - 0.5) * 0.4, 0.5 + (Math.random() - 0.5) * 0.4, 0.05, 0.45);
    };
    const id = window.setInterval(seed, 2200);
    seed();
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [system, gl]);

  useFrame((state, dt) => {
    system.step(gl, dt);
    if (matRef.current) {
      matRef.current.uniforms.uHeight.value = system.heightTexture();
      matRef.current.uniforms.uNormalTex.value = system.normalTexture();
      matRef.current.uniforms.uCam.value.copy(camera.position);
      matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  const handlePointer = (e: any) => {
    const uv = e.uv;
    if (!uv) return;
    system.injectDrop(gl, uv.x, uv.y, 0.035, 0.55);
  };

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      onPointerDown={handlePointer}
      onPointerMove={(e) => {
        // throttle move ripples
        if (Math.random() < 0.06) handlePointer(e);
      }}
    >
      <planeGeometry args={[40, 40, 192, 192]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
