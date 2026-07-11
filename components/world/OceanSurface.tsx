'use client';

/**
 * OceanSurface — custom WebGL2 water surface for v0.14.
 *
 * Hybrid Gerstner (4 waves) + dual scrolling macro normals + depth color +
 * Fresnel sky/scene mix + folding-driven foam. The plane sits ABOVE the
 * submerged scene at y = SURFACE_Y; the camera lives below so we see the
 * underside of the surface (BackSide) most of the time.
 *
 * We don't use planar reflection (too mirror-like) or stock drei <Water/>.
 * The surface reads as oceanic + restrained + premium.
 *
 * Tuning constants come from INTERNAL_WATER_ENGINE_NOTES.md "Specific
 * starting values for our port".
 */

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const SURFACE_Y = 14;

const vert = /* glsl */ `
  uniform float uTime;
  uniform vec2 uDirs[4];
  uniform vec4 uWavesAmp;     // amplitudes
  uniform vec4 uWavesLen;     // wavelengths
  uniform vec4 uWavesSteep;   // steepness
  uniform float uSpeed;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vFolding;
  varying vec2 vUv;

  vec3 gerstner(vec2 xz, out vec3 outN, out float outFold) {
    vec3 p = vec3(0.0);
    vec3 n = vec3(0.0, 1.0, 0.0);
    float fold = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 d = normalize(uDirs[i]);
      float amp = uWavesAmp[i];
      float len = uWavesLen[i];
      float steep = uWavesSteep[i];
      float k = 6.28318530718 / max(len, 0.001);
      float w = sqrt(9.81 * k);
      float f = k * dot(d, xz) - w * uTime * uSpeed;
      float s = sin(f); float c = cos(f);
      float ka = k * amp;
      p.x += -steep * amp * d.x * s;
      p.y +=  amp * c;
      p.z += -steep * amp * d.y * s;
      n.x += d.x * ka * s;
      n.y -= steep * ka * c;
      n.z += d.y * ka * s;
      fold += steep * ka * c;
    }
    outN = normalize(n);
    outFold = fold;
    return p;
  }

  void main() {
    vUv = uv;
    vec3 disp;
    vec3 nrm;
    float fold;
    disp = gerstner(position.xz, nrm, fold);
    vec3 displaced = position + disp;
    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * nrm);
    vFolding = fold;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const frag = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uCameraPos;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uTransmissionColor;
  uniform vec3 uSkyColor;
  uniform vec3 uHorizonColor;
  uniform float uFresnelPower;
  uniform float uMinReflect;
  uniform float uMaxReflect;
  uniform float uFoamThreshold;
  uniform float uFoamSoftness;
  uniform float uFoamOpacity;
  uniform vec2 uFlowA;
  uniform vec2 uFlowB;
  uniform float uViewFromBelow; // 1.0 if camera under surface

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vFolding;
  varying vec2 vUv;

  // ----- value noise -----
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // synthesized macro normals (no texture asset required)
  vec3 sampleMacroNormal(vec2 uv) {
    vec2 uvA = uv * 22.0 + uFlowA * uTime;
    vec2 uvB = uv * 47.0 + uFlowB * uTime;
    float h1 = vnoise(uvA);
    float h2 = vnoise(uvB);
    float hx = vnoise(uvA + vec2(0.01, 0.0)) - h1;
    float hz = vnoise(uvA + vec2(0.0, 0.01)) - h1;
    float gx = vnoise(uvB + vec2(0.01, 0.0)) - h2;
    float gz = vnoise(uvB + vec2(0.0, 0.01)) - h2;
    vec3 nA = normalize(vec3(-hx * 8.0, 1.0, -hz * 8.0));
    vec3 nB = normalize(vec3(-gx * 4.0, 1.0, -gz * 4.0));
    return normalize(nA + nB * 0.55);
  }

  vec3 atmosphere(vec3 V, vec3 N) {
    float upDot = clamp(dot(reflect(-V, N), vec3(0.0, 1.0, 0.0)), 0.0, 1.0);
    return mix(uHorizonColor, uSkyColor, upDot);
  }

  void main() {
    vec3 baseN = normalize(vNormal);
    vec3 macroN = sampleMacroNormal(vUv);
    // blend macro normal in tangent-ish space (cheap)
    vec3 N = normalize(mix(baseN, normalize(baseN + macroN * 0.35), 0.6));

    vec3 V = normalize(uCameraPos - vWorldPos);

    // Depth color — Y component of N (pointing camera-ward when looking up) hints depth
    float depthMix = clamp(0.5 + N.y * 0.5, 0.0, 1.0);
    vec3 waterCol = mix(uDeepColor, uShallowColor, depthMix);
    waterCol = mix(waterCol, uTransmissionColor, 0.25);

    // Fresnel — reflection grows at grazing
    float fres = pow(1.0 - clamp(dot(V, N), 0.0, 1.0), uFresnelPower);
    float reflAmt = mix(uMinReflect, uMaxReflect, fres);

    // Sky/horizon analytic reflection (kept restrained for sanctuary feel)
    vec3 skyRef = atmosphere(V, N);

    vec3 color = mix(waterCol, skyRef, reflAmt);

    // Foam from wave folding (above-surface only — folding is high at crests)
    float foam = smoothstep(uFoamThreshold, uFoamThreshold + uFoamSoftness, vFolding);
    color = mix(color, vec3(0.85, 0.92, 0.95), foam * uFoamOpacity * (1.0 - uViewFromBelow));

    // Underside tint — when viewed from below (camera underwater) we want
    // a brighter glowing membrane, not a foamy crest
    if (uViewFromBelow > 0.5) {
      // sky pierces through — backscatter
      vec3 underside = mix(uShallowColor, uTransmissionColor, 0.6);
      underside = mix(underside, vec3(0.65, 0.85, 1.0), 0.35 * (1.0 - fres));
      color = mix(underside, color, 0.18);
    }

    // Soft alpha for the BackSide read so the rest of the scene reads through
    float alpha = mix(0.62, 0.85, fres);

    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

type Props = {
  /** y position of the surface plane */
  y?: number;
  /** plane world size */
  size?: number;
  /** plane subdivision */
  segments?: number;
};

export function OceanSurface({ y = SURFACE_Y, size = 260, segments = 192 }: Props) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { camera } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCameraPos: { value: new THREE.Vector3() },
      // 4 Gerstner wave directions
      uDirs: {
        value: [
          new THREE.Vector2(1.0, 0.0),
          new THREE.Vector2(0.6, 0.8),
          new THREE.Vector2(-0.7, 0.7),
          new THREE.Vector2(-0.2, -0.95),
        ],
      },
      // amplitudes / wavelengths / steepness — sanctuary-tuned
      uWavesAmp:   { value: new THREE.Vector4(0.18, 0.11, 0.07, 0.035) },
      uWavesLen:   { value: new THREE.Vector4(38, 22, 12, 6.5) },
      uWavesSteep: { value: new THREE.Vector4(0.18, 0.14, 0.10, 0.06) },
      uSpeed: { value: 0.85 },

      uShallowColor:     { value: new THREE.Color('#1a3035') },
      uDeepColor:        { value: new THREE.Color('#051a15') },
      uTransmissionColor:{ value: new THREE.Color('#3a6068') },
      uSkyColor:         { value: new THREE.Color('#7fb9d8') },
      uHorizonColor:     { value: new THREE.Color('#2a7a98') },
      uFresnelPower: { value: 5.0 },
      uMinReflect:   { value: 0.08 },
      uMaxReflect:   { value: 0.72 },
      uFoamThreshold:{ value: 0.72 },
      uFoamSoftness: { value: 0.09 },
      uFoamOpacity:  { value: 0.22 },
      uFlowA: { value: new THREE.Vector2(0.014, -0.009) },
      uFlowB: { value: new THREE.Vector2(-0.011, 0.016) },
      uViewFromBelow: { value: 1.0 },
    }),
    []
  );

  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
    mat.current.uniforms.uCameraPos.value.copy(camera.position);
    // viewFromBelow flag updates per frame
    mat.current.uniforms.uViewFromBelow.value = camera.position.y < y ? 1.0 : 0.0;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={2}>
      <planeGeometry args={[size, size, segments, segments]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
