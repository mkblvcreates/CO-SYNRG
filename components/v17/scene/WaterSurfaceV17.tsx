/**
 * COHESION SYNERGY v0.17 — Water Surface (realism pass)
 *
 * Upgrades the v0.16 surface shader with:
 *  - dual-octave caustic banding driven by simulation normals (not just UV)
 *  - depth-aware deep/shallow gradient with Beer-Lambert absorption
 *  - sharper micro-spec + softer Fresnel for "underwater firmament"
 *  - sun-disk reflection via reflected view vector
 *  - radial sun-mask used elsewhere for godrays
 *
 * Still WebGL2. Heightfield + normal textures come from existing
 * WaterSystem (no engine change required).
 */
'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WaterSystem, WaterQualityKey } from '@/components/v16/engine/WaterSystem';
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
  uniform vec2  uRes;
  uniform vec2  uPointer;       // screen-space, 0..1, bottom-left origin (matches gl_FragCoord)
  uniform float uPointerActive; // fades 0..1 with recent pointer movement
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vHeight;

  // 2D hash for stable noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    // v0.19 — White System water plane. Not a deep firmament pool anymore
    // — more like a lightly-inked reflective sheet with lavender wash and
    // graphite hairline ripples where the height field peaks. No sun disk,
    // no warm caustics, no bright specular. The plane defers to the paper.
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCam - vWorldPos);

    // Slight Fresnel edge — pulls the plane toward slightly warmer white
    // at grazing angles, like a matte laminated sheet
    float NdotV = max(dot(N, V), 0.0);
    float fres = pow(1.0 - NdotV, 3.0);

    // Ripple structure — two noise octaves stamp *darker* graphite bands
    // into the paper where the height field peaks. Depth is inverted from
    // v0.17: the water is BRIGHTER at rest and DARKER at ripple crests
    // (ink pooling into the wave grooves).
    float c1 = noise(vUv * 18.0 + N.xz * 4.0 + uTime * 0.08);
    float c2 = noise(vUv * 34.0 - N.xz * 6.0 - uTime * 0.12);
    float rippleInk = pow(max(c1 * c2 * 1.6, 0.0), 2.6) * uCaustic;

    // Base plane: near-white paper tinted with lavender in the crests
    float depthMix = clamp(vHeight * 4.0 + 0.5, 0.0, 1.0);
    vec3 base = mix(uDeep, uShallow, depthMix);

    // Compose: paper base, minus a graphite ink pool at ripple crests,
    // plus a subtle lavender veil where the light glances.
    vec3 col = base;
    col = mix(col, uDeep, rippleInk * 0.4);
    col = mix(col, uSunColor, fres * 0.10);

    // Distance haze — fades to the near-white paper, not to darkness.
    float dist = length(uCam - vWorldPos);
    float haze = smoothstep(8.0, 60.0, dist);
    col = mix(col, uShallow, haze * 0.55);

    // Cursor-reactive highlight — a soft indigo/lavender glint that follows
    // the pointer across the water, echoing the veil's cursor-tracking
    // language in the 3D scene. Screen-space, so it reads as a light
    // moving with the cursor rather than a fixed world-space spot.
    vec2 screenUV = gl_FragCoord.xy / uRes;
    float pDist = distance(screenUV, uPointer);
    float pGlow = exp(-pDist * pDist * 22.0) * uPointerActive;
    col = mix(col, uSunColor, pGlow * 0.7);
    col += uSunColor * pGlow * 0.35;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function WaterSurfaceV17({ system }: { system: WaterSystem }) {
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
        uDisp: { value: 0.32 },
        // v0.19 White System palette — uDeep is graphite ink for ripple crests,
        // uShallow is near-paper white for the resting plane, uSunColor is
        // a very faint lavender veil applied only at grazing angles.
        uDeep: { value: new THREE.Color('#2B2B2B') },      // substrate ink
        uShallow: { value: new THREE.Color('#F4F3F7') },   // near-paper
        uSun: { value: new THREE.Vector3(0.35, 1.0, 0.25).normalize() },
        uSunColor: { value: new THREE.Color('#B3B2DA') },  // lavender veil
        uCam: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uCaustic: { value: 0.45 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerActive: { value: 0 },
      },
      transparent: false,
    });
    return m;
  }, [system]);

  const pointerActiveRef = useRef(0);
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  const idleFramesRef = useRef(0);

  useEffect(() => {
    matRef.current = material;
  }, [material]);

  useEffect(() => {
    system.setQuality(waterQuality as WaterQualityKey);
  }, [waterQuality, system]);

  // Seed ripples continuously so the surface is alive
  useEffect(() => {
    let cancelled = false;
    const seed = () => {
      if (cancelled) return;
      system.injectDrop(
        gl,
        0.5 + (Math.random() - 0.5) * 0.55,
        0.5 + (Math.random() - 0.5) * 0.55,
        0.04 + Math.random() * 0.025,
        0.4 + Math.random() * 0.25
      );
    };
    const id = window.setInterval(seed, 1500);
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

      const size = state.size;
      const dpr = state.viewport.dpr;
      matRef.current.uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
      // state.pointer is R3F's own tracked NDC pointer (-1..1, Y-up) — the
      // same pipeline that already drives the ripple injection below, so
      // this stays in lockstep with what's proven to receive real events.
      const uvX = state.pointer.x * 0.5 + 0.5;
      const uvY = state.pointer.y * 0.5 + 0.5;
      matRef.current.uniforms.uPointer.value.set(uvX, uvY);
      const moved = prevPointer.current.distanceTo(state.pointer) > 0.0005;
      prevPointer.current.copy(state.pointer);
      idleFramesRef.current = moved ? 0 : idleFramesRef.current + 1;
      const target = idleFramesRef.current < 90 ? 1 : 0; // ~1.5s at 60fps
      pointerActiveRef.current += (target - pointerActiveRef.current) * Math.min(1, dt * 3);
      matRef.current.uniforms.uPointerActive.value = pointerActiveRef.current;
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
        if (Math.random() < 0.06) handlePointer(e);
      }}
    >
      {/* Large enough that the plane's far edge stays past the fog/haze
          falloff at any reasonable camera height — a smaller plane left a
          hard seam where the geometry ended before the fog fully hid it. */}
      <planeGeometry args={[400, 400, 224, 224]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
