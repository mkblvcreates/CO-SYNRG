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

    // Specular glints — Blinn-Phong highlight off the ripple normals, tight
    // exponent so it reads as crisp light catching wave facets (the realism
    // pass) rather than a broad glossy sheen. The ripple *physics* stay
    // exactly as calm as before — this only changes how existing motion is
    // shaded, so the surface still reads as gently breathing, not choppy.
    vec3 L = normalize(uSun);
    vec3 H = normalize(L + V);
    // Softened for the civic-light world: the raytraced glints read as a
    // gentle sheen rather than sharp sparkle, so the surface stays calm.
    float spec = pow(max(dot(N, H), 0.0), 140.0);
    col += vec3(1.0) * spec * 0.3;
    // A softer, wider highlight fills in the glint's edge so it doesn't
    // read as a single hard pixel-dot.
    float specSoft = pow(max(dot(N, H), 0.0), 24.0);
    col += uSunColor * specSoft * 0.08;

    // Distance haze — fades to the near-white paper, not to darkness. A
    // wider falloff than before so the horizon stays gently legible rather
    // than flattening into a blank sheet a short distance out.
    float dist = length(uCam - vWorldPos);
    float haze = smoothstep(10.0, 90.0, dist);
    col = mix(col, uShallow, haze * 0.42);

    // Ocean chop — fine, ever-present sparkle independent of the simulated
    // height field so the surface keeps reading as water even where the
    // heightfield ripples have faded, all the way to the horizon. Applied
    // after haze so it survives the distance fade instead of washing out.
    float chop = noise(vUv * 90.0 + uTime * 0.16) * noise(vUv * 60.0 - uTime * 0.12 + 4.2);
    float chopGlint = pow(clamp(chop, 0.0, 1.0), 3.2) * 0.09;
    col += uSunColor * chopGlint;

    // Cursor-reactive highlight — a soft indigo/lavender glint that follows
    // the pointer across the water, echoing the veil's cursor-tracking
    // language in the 3D scene. Screen-space, so it reads as a light
    // moving with the cursor rather than a fixed world-space spot.
    vec2 screenUV = gl_FragCoord.xy / uRes;
    float pDist = distance(screenUV, uPointer);
    float pGlow = exp(-pDist * pDist * 22.0) * uPointerActive;
    col = mix(col, uSunColor, pGlow * 0.7);
    col += uSunColor * pGlow * 0.35;

    // Civic grid — the same world-space lattice the entry field carries,
    // rendered here as a whisper-faint graphite ruling on the light water
    // so the two scenes read as one continuous place. Fades out with
    // distance so the horizon stays clean paper.
    vec2 gcoord = vWorldPos.xz * 0.55;
    vec2 gw = abs(fract(gcoord - 0.5) - 0.5) / fwidth(gcoord);
    float gline = 1.0 - min(min(gw.x, gw.y), 1.0);
    float gridFade = 1.0 - smoothstep(8.0, 46.0, dist);
    col -= vec3(0.055, 0.05, 0.035) * gline * gridFade;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface WaterSurfaceV17Props {
  system: WaterSystem;
  /** Ripple-crest ink color. Defaults to the White System's graphite. */
  deepColor?: string;
  /** Resting-plane color. Defaults to the White System's near-paper white. */
  shallowColor?: string;
  /** Fresnel / specular tint. Defaults to the White System's lavender veil. */
  sunColor?: string;
  /** Scales vertex displacement + ripple-injection strength. 1 = /world's
   * calm default; the entry gate runs this higher for more visibly active
   * physical ripples, not just shader color. */
  rippleIntensity?: number;
  /** Cursor-sweep tracer ripples (justoperate-style trail) */
  moveTracers?: boolean;
}

export function WaterSurfaceV17({
  system,
  deepColor = '#2B2B2B',
  shallowColor = '#F4F3F7',
  sunColor = '#B3B2DA',
  rippleIntensity = 1,
  moveTracers = false,
}: WaterSurfaceV17Props) {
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
        uDisp: { value: 0.22 * rippleIntensity },
        // uDeep = ripple-crest ink, uShallow = resting-plane color,
        // uSunColor = fresnel/specular tint — caller-configurable so
        // the entry gate can run a night-ocean palette while /world
        // keeps the White System defaults.
        uDeep: { value: new THREE.Color(deepColor) },
        uShallow: { value: new THREE.Color(shallowColor) },
        uSun: { value: new THREE.Vector3(0.35, 1.0, 0.25).normalize() },
        uSunColor: { value: new THREE.Color(sunColor) },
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
  }, [system, deepColor, shallowColor, sunColor, rippleIntensity]);

  const pointerActiveRef = useRef(0);
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  const idleFramesRef = useRef(0);

  useEffect(() => {
    matRef.current = material;
  }, [material]);

  useEffect(() => {
    system.setQuality(waterQuality as WaterQualityKey);
  }, [waterQuality, system]);

  // Seed ripples continuously so the surface is alive. Strength, radius,
  // cadence, and injection spread all scale with rippleIntensity so the
  // entry gate can run visibly more active physical ripples — reaching
  // toward the horizon, not just the center — without touching /world's
  // calm default (rippleIntensity=1 reproduces the original tuning
  // exactly, spread included).
  useEffect(() => {
    let cancelled = false;
    const spread = Math.min(0.92, 0.55 + (rippleIntensity - 1) * 0.4);
    const seed = () => {
      if (cancelled) return;
      system.injectDrop(
        gl,
        0.5 + (Math.random() - 0.5) * spread,
        0.5 + (Math.random() - 0.5) * spread,
        (0.032 + Math.random() * 0.018) * Math.sqrt(rippleIntensity),
        // Gentler ambient swell — the civic world breathes rather than
        // churns; the landing page keeps its livelier tuning via
        // rippleIntensity.
        (0.15 + Math.random() * 0.10) * rippleIntensity
      );
    };
    const id = window.setInterval(seed, 2800 / rippleIntensity);
    seed();
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [system, gl, rippleIntensity]);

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

  // Click is the deliberate beat — a clearly felt physical ripple,
  // mirroring the veil's "press activates" language. With moveTracers on
  // (/world), cursor sweeps additionally leave a faint physical trail —
  // small drops throttled by travel distance (justoperate-style tracers);
  // without it, movement stays glow-only (the calm landing tuning).
  const handleClick = (e: any) => {
    const uv = e.uv;
    if (!uv) return;
    system.injectDrop(gl, uv.x, uv.y, 0.05, 0.95);
  };
  const tracerPrevUv = useRef(new THREE.Vector2(0.5, 0.5));
  const handleTracerMove = (e: any) => {
    const uv = e.uv as THREE.Vector2 | undefined;
    if (!uv) return;
    if (tracerPrevUv.current.distanceTo(uv) > 0.004) {
      system.injectDrop(gl, uv.x, uv.y, 0.012, 0.14);
      tracerPrevUv.current.copy(uv);
    }
  };

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      onPointerDown={handleClick}
      onPointerMove={moveTracers ? handleTracerMove : undefined}
    >
      {/* Large enough that the plane's far edge stays past the fog/haze
          falloff at any reasonable camera height — a smaller plane left a
          hard seam where the geometry ended before the fog fully hid it. */}
      <planeGeometry args={[400, 400, 224, 224]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
