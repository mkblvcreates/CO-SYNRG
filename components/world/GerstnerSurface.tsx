'use client';

/**
 * GerstnerSurface — the underside of the ocean surface, seen from below.
 *
 * A large plane above the camera, displaced by 3 summed Gerstner waves on
 * the GPU. Color is sampled from the sky-above-water (warm photonic) and
 * mixed with the dark teal of the water column based on view angle and a
 * caustic-noise alpha mask.
 *
 * Renders only above Y > 6 so it never intrudes on the orb cluster. Set up
 * with side: BackSide so we see the underside even though the plane normal
 * points down at us.
 *
 * Performance: 64x64 grid is plenty for a smooth Gerstner; shader is cheap.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const VERT = /* glsl */ `
uniform float uTime;
uniform vec4  uWaveA; // dir.x, dir.y, steepness, wavelength
uniform vec4  uWaveB;
uniform vec4  uWaveC;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;

vec3 gerstnerWave(vec4 wave, vec3 p, inout vec3 tangent, inout vec3 binormal) {
  float steepness = wave.z;
  float wavelength = wave.w;
  float k = 6.2831853 / wavelength;
  float c = sqrt(9.8 / k);
  vec2 d = normalize(wave.xy);
  float f = k * (dot(d, p.xz) - c * uTime);
  float a = steepness / k;
  tangent  += vec3(-d.x*d.x*(steepness*sin(f)), d.x*(steepness*cos(f)), -d.x*d.y*(steepness*sin(f)));
  binormal += vec3(-d.x*d.y*(steepness*sin(f)), d.y*(steepness*cos(f)), -d.y*d.y*(steepness*sin(f)));
  return vec3(d.x*(a*cos(f)), a*sin(f), d.y*(a*cos(f)));
}

void main() {
  vUv = uv;
  vec3 p = position;
  vec3 tangent  = vec3(1.0, 0.0, 0.0);
  vec3 binormal = vec3(0.0, 0.0, 1.0);
  p += gerstnerWave(uWaveA, position, tangent, binormal);
  p += gerstnerWave(uWaveB, position, tangent, binormal);
  p += gerstnerWave(uWaveC, position, tangent, binormal);
  vec3 n = normalize(cross(binormal, tangent));
  vNormal = (modelMatrix * vec4(n, 0.0)).xyz;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3  uSkyColor;       // luminous photonic (above)
uniform vec3  uWaterColor;     // deep teal (below)
uniform vec3  uHorizonColor;   // mid mix
uniform float uOpacity;
varying vec3  vWorldPos;
varying vec3  vNormal;
varying vec2  vUv;

// Cheap value noise for caustic ripple in the alpha.
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f*f*(3.0 - 2.0*f);
  return mix(
    mix(hash(i + vec2(0,0)), hash(i + vec2(1,0)), u.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x),
    u.y);
}

void main() {
  // View direction from fragment toward camera (we're below the surface
  // looking up). Normal points DOWN at us (BackSide rendering).
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.0);

  // Caustic-ish band — two scrolling noise layers shifted by surface UV.
  float n1 = noise(vUv * 22.0 + vec2(uTime * 0.08, uTime * 0.05));
  float n2 = noise(vUv * 38.0 - vec2(uTime * 0.04, uTime * 0.09));
  float caustic = smoothstep(0.55, 1.0, n1 * 0.6 + n2 * 0.5);

  // Color: skylight peeks through where surface is flat; water tint where it's steep.
  vec3 baseCol = mix(uWaterColor, uHorizonColor, smoothstep(0.0, 0.6, fresnel));
  vec3 col     = mix(baseCol, uSkyColor, fresnel * 0.9);
  // Caustic flicker brightens randomly across the surface.
  col += uSkyColor * caustic * 0.32;

  // Alpha: surface is mostly translucent; brighter where caustic peaks.
  float alpha = uOpacity * (0.55 + 0.45 * caustic);

  gl_FragColor = vec4(col, alpha);
}
`;

type Props = {
  /** Y position of the calm surface (waves displace around this) */
  y?: number;
  /** Plane span on X/Z */
  size?: number;
  /** Mesh subdivisions */
  segments?: number;
  /** 0..1 overall alpha */
  opacity?: number;
};

export function GerstnerSurface({
  y = 14,
  size = 220,
  segments = 96,
  opacity = 0.65,
}: Props) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      // dir.x, dir.y, steepness, wavelength
      // Sanctuary-grade: almost imperceptible. Glass with a pulse, not ocean swells.
      uWaveA: { value: new THREE.Vector4(1.0, 0.0, 0.022, 24.0) },
      uWaveB: { value: new THREE.Vector4(0.7, 0.7, 0.014, 12.0) },
      uWaveC: { value: new THREE.Vector4(-0.3, 0.9, 0.009, 6.0) },
      uSkyColor: { value: new THREE.Color('#cfe8ff') },
      uHorizonColor: { value: new THREE.Color('#5fa8c4') },
      uWaterColor: { value: new THREE.Color('#0a3a52') },
      uOpacity: { value: opacity },
    }),
    [opacity],
  );

  useFrame((_, dt) => {
    if (matRef.current) {
      (matRef.current.uniforms.uTime as { value: number }).value += dt;
    }
  });

  return (
    <mesh position={[0, y, -10]} rotation={[Math.PI / 2, 0, 0]} renderOrder={-2}>
      <planeGeometry args={[size, size, segments, segments]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={VERT}
        fragmentShader={FRAG}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
      />
    </mesh>
  );
}
