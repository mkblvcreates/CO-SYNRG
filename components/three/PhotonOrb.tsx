'use client';

import { forwardRef, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * PhotonOrb — volumetric point-cloud hologram orb.
 *
 * Direction (locked from C4B1AA98 LED matrix + 378D57AE mission-log point sphere +
 * hashgraphvc.com + ibi.cash refs):
 *   • Orb is NOT a translucent body — it's a CLOUD of glowing photon points
 *   • ~4,000 particles distributed inside a sphere volume with radial falloff
 *   • Each point is a circular additive sprite (soft glow disk)
 *   • Density-driven brightness: brighter toward core, sparse at rim
 *   • Per-point alpha twinkle + slight Z drift = live projection feel
 *   • Bright cyan emissive sigil floats in front of the cloud (additive plane)
 *   • Solea mode: bigger cloud, brighter, with violet-pink core
 *
 * Render note: requires Bloom post-processing on the Canvas to get the smeared
 * photon depth-field quality. Without bloom the cloud reads as discrete dots.
 */

export interface PhotonOrbProps {
  position: [number, number, number];
  scale?: number;
  /** Photon color (rim/outer). */
  glowColor?: string;
  /** Core color (denser inside). */
  coreColor?: string;
  /** Glyph image url (transparent PNG). */
  glyphUrl?: string | null;
  /** Tint applied to the sigil. */
  glyphTint?: string;
  /** Sigil plane size in orb-local units. */
  glyphSize?: number;
  /** Solea mode: larger, brighter cloud with violet core. */
  soleaMode?: boolean;
  /** Point count — 3000–5000 sweet spot. */
  pointCount?: number;
  seed?: number;
  breathHz?: number;
}

// Build a circular soft-glow sprite texture once (shared across all orbs)
function makePhotonSprite(): THREE.CanvasTexture {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.18)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let _sharedSprite: THREE.CanvasTexture | null = null;
function getSprite(): THREE.CanvasTexture {
  if (typeof window === 'undefined') {
    // SSR guard — won't actually render server-side
    return new THREE.CanvasTexture(new Image());
  }
  if (!_sharedSprite) _sharedSprite = makePhotonSprite();
  return _sharedSprite;
}

export function PhotonOrb({
  position,
  scale = 1,
  glowColor = '#9FE4FF',
  coreColor = '#2EA8FF',
  glyphUrl = null,
  glyphTint = '#E7F8FF',
  glyphSize = 0.95,
  soleaMode = false,
  pointCount,
  seed = 0,
  breathHz = 0.32,
}: PhotonOrbProps) {
  const group = useRef<THREE.Group>(null);
  const points = useRef<THREE.Points>(null);
  const glyphRef = useRef<THREE.Group>(null);

  const N = pointCount ?? (soleaMode ? 11000 : 7500);

  /**
   * Distribute N points inside a unit sphere with radial density bias toward
   * the core (more dense inside, sparse at rim).
   *
   * Per-point attributes:
   *   • position (xyz inside sphere)
   *   • aRand (random 0..1) for twinkle phase
   *   • aRadial (0..1) — distance from center, drives color + size
   */
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3);
    const rand = new Float32Array(N);
    const radial = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      // Bias radius toward center: r = cbrt(u) gives uniform, but we want denser core
      // so use r = u^0.55 — pulls more samples inward
      const u = Math.random();
      const r = Math.pow(u, 0.55);
      // Random direction on unit sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.sin(phi) * Math.sin(theta);
      const sz = Math.cos(phi);
      pos[i * 3 + 0] = sx * r;
      pos[i * 3 + 1] = sy * r;
      pos[i * 3 + 2] = sz * r;
      rand[i] = Math.random();
      radial[i] = r;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    geo.setAttribute('aRadial', new THREE.BufferAttribute(radial, 1));
    return geo;
  }, [N]);

  const pointMaterial = useMemo(() => {
    const sprite = getSprite();
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGlow: { value: new THREE.Color(glowColor) },
        uCore: { value: new THREE.Color(coreColor) },
        uSprite: { value: sprite },
        uSize: { value: soleaMode ? 24.0 : 16.0 },
        uIntensity: { value: soleaMode ? 1.0 : 0.85 },
        uDpr: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.5) : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uSize;
        uniform float uDpr;
        attribute float aRand;
        attribute float aRadial;
        varying float vRadial;
        varying float vTwinkle;
        void main() {
          vRadial = aRadial;

          // Slight z-drift / breathing
          vec3 p = position;
          float drift = sin(uTime * 0.7 + aRand * 6.2831) * 0.012;
          p += normalize(p + vec3(0.0001)) * drift;

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPos;

          // Twinkle phase
          vTwinkle = 0.6 + 0.4 * sin(uTime * 1.3 + aRand * 12.566);

          // Size: bigger toward core (denser, brighter), smaller at rim
          float coreBoost = 1.0 + (1.0 - aRadial) * 0.8;
          // Perspective size attenuation
          float pSize = uSize * coreBoost * uDpr / -mvPos.z;
          gl_PointSize = pSize;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uSprite;
        uniform vec3 uGlow;
        uniform vec3 uCore;
        uniform float uIntensity;
        varying float vRadial;
        varying float vTwinkle;
        void main() {
          // gl_PointCoord is the sprite UV
          vec4 t = texture2D(uSprite, gl_PointCoord);
          if (t.a < 0.01) discard;

          // Color blend: core color at center, glow color at rim
          vec3 col = mix(uCore, uGlow, smoothstep(0.0, 0.85, vRadial));

          // Density modulation: denser core = brighter points; rim = dimmer
          float density = mix(1.1, 0.4, vRadial);

          float a = t.a * density * vTwinkle * uIntensity;
          gl_FragColor = vec4(col, a);
        }
      `,
    });
  }, [glowColor, coreColor, soleaMode]);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const breath = 1 + Math.sin(t * breathHz * 2 * Math.PI + seed) * 0.035;
    group.current.scale.setScalar(scale * breath);
    group.current.position.x = position[0] + Math.sin(t * 0.18 + seed * 1.3) * 0.06;
    group.current.position.y = position[1] + Math.cos(t * 0.15 + seed * 2.1) * 0.05;

    pointMaterial.uniforms.uTime.value = t + seed;

    // Slow dreamy cloud rotation — parallax depth, no spin distraction
    if (points.current) {
      points.current.rotation.y = t * 0.018 + seed;
      points.current.rotation.x = Math.sin(t * 0.028 + seed) * 0.08;
    }

    if (glyphRef.current) {
      glyphRef.current.quaternion.copy(state.camera.quaternion);
    }
  });

  return (
    <group ref={group} position={position}>
      <points ref={points} geometry={geometry} material={pointMaterial} />

      {glyphUrl ? (
        <GlyphPhotons
          ref={glyphRef}
          url={glyphUrl}
          tint={glyphTint}
          size={glyphSize}
          soleaMode={soleaMode}
          seed={seed}
        />
      ) : null}
    </group>
  );
}

/**
 * GlyphPhotons — sigil rendered as a 2D point cloud sampled from the PNG alpha.
 * The image is drawn to an offscreen canvas, then we sample pixels above an alpha
 * threshold and emit one photon point per sample. Same additive sprite material
 * as the orb body, so the sigil reads as part of the same photon field — not a
 * pasted plane.
 */
const GlyphPhotons = forwardRef<
  THREE.Group,
  { url: string; tint: string; size: number; soleaMode: boolean; seed: number }
>(function GlyphPhotonsInner({ url, tint, size, soleaMode, seed }, ref) {
  const tex = useLoader(THREE.TextureLoader, url);

  const { geometry, material } = useMemo(() => {
    // Sample the glyph PNG into a point cloud
    const img = tex.image as HTMLImageElement;
    const sampleDim = 128; // sample grid resolution
    const c = document.createElement('canvas');
    c.width = sampleDim;
    c.height = sampleDim;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0, sampleDim, sampleDim);
    const data = ctx.getImageData(0, 0, sampleDim, sampleDim).data;

    // Collect pixels above alpha threshold
    const sampledPositions: [number, number][] = [];
    for (let y = 0; y < sampleDim; y++) {
      for (let x = 0; x < sampleDim; x++) {
        const a = data[(y * sampleDim + x) * 4 + 3];
        if (a > 60) {
          // Map to [-0.5, 0.5] range, flip Y for three.js
          const u = (x / sampleDim - 0.5);
          const v = -(y / sampleDim - 0.5);
          sampledPositions.push([u, v]);
        }
      }
    }

    // Random subsample to keep point count reasonable
    const targetCount = soleaMode ? 1800 : 1400;
    const stride = Math.max(1, Math.floor(sampledPositions.length / targetCount));
    const picked = sampledPositions.filter((_, i) => i % stride === 0);

    const N = picked.length;
    const pos = new Float32Array(N * 3);
    const rand = new Float32Array(N);
    const radial = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const [u, v] = picked[i];
      // Scale glyph to requested size, small jitter for organic feel
      pos[i * 3 + 0] = u * size + (Math.random() - 0.5) * 0.008;
      pos[i * 3 + 1] = v * size + (Math.random() - 0.5) * 0.008;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.02; // tiny z spread for depth
      rand[i] = Math.random();
      radial[i] = 0.0; // treat all glyph photons as "core" — brightest
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    geo.setAttribute('aRadial', new THREE.BufferAttribute(radial, 1));

    const sprite = getSprite();
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color(tint) },
        uSprite: { value: sprite },
        uSize: { value: soleaMode ? 11.0 : 9.0 },
        uIntensity: { value: soleaMode ? 1.3 : 1.15 },
        uDpr: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.5) : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uSize;
        uniform float uDpr;
        attribute float aRand;
        varying float vTwinkle;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPos;
          vTwinkle = 0.7 + 0.3 * sin(uTime * 1.6 + aRand * 12.566);
          gl_PointSize = uSize * uDpr / -mvPos.z;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uSprite;
        uniform vec3 uTint;
        uniform float uIntensity;
        varying float vTwinkle;
        void main() {
          vec4 t = texture2D(uSprite, gl_PointCoord);
          if (t.a < 0.01) discard;
          gl_FragColor = vec4(uTint, t.a * vTwinkle * uIntensity);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [tex, tint, size, soleaMode]);

  useFrame((state) => {
    (material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime + seed;
  });

  return (
    <group ref={ref}>
      <points geometry={geometry} material={material} position={[0, 0, 0.04]} />
    </group>
  );
});
