/**
 * COHESION SYNERGY v0.19 — Ambient Splat Field (White System, R3F)
 *
 * v0.18-p1 rendered warm chromatic Gaussians additive-blended on a dark
 * firmament. The White System reference HTMLs (Specimen Lens + Kansas
 * Living Veil) demand the opposite:
 *
 *   • white paper field (--void #FFFFFF)
 *   • graphite substrate marks (--bone #1E1E1E, --substrate #2B2B2B)
 *   • lavender veil at 5-10% (--lavender #B3B2DA)
 *   • NO glow, NO neon
 *
 * Splats are still procedural Gaussians on a canvas atlas, still 4
 * variants sampled by aVariant. What changed:
 *
 *   • Palette is greyscale + lavender wash, NOT chromatic warm/cool.
 *   • Blending flips from AdditiveBlending → NormalBlending (premultiplied
 *     alpha effect) so splats settle *into* the paper instead of blooming
 *     above it. Additive on white just erases the mark.
 *   • Atlas alpha now carries a subtle darkening of the field rather than
 *     an emissive core — reads as pigment/ink on paper.
 *   • Count reduced 420 → 260 so the field feels architectural, not misty.
 *   • Alpha ceiling clamped low (0.14) — atmosphere, not clutter.
 */
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────
// Procedural splat texture atlas — 4 pigment variants on 2x2 grid.
// Each Gaussian is monochrome: R,G,B all equal to alpha × dark shade.
// The receiving shader then tints per-splat with graphite or lavender.
// ─────────────────────────────────────────────────────────────
function buildSplatAtlas(): THREE.Texture {
  const CELL = 128;
  const GRID = 2;
  const SIZE = CELL * GRID;
  const canvas =
    typeof document !== 'undefined'
      ? document.createElement('canvas')
      : ({ getContext: () => null } as unknown as HTMLCanvasElement);
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const empty = new THREE.DataTexture(
      new Uint8Array(4),
      1,
      1,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );
    empty.needsUpdate = true;
    return empty;
  }

  ctx.clearRect(0, 0, SIZE, SIZE);

  // 4 splat kernels — vary softness + noise. All monochrome.
  const variants = [
    { sharpness: 3.2, noise: 0.05, edge: 1.0 },   // soft mist
    { sharpness: 4.6, noise: 0.09, edge: 0.85 },  // tighter grain
    { sharpness: 2.8, noise: 0.03, edge: 1.12 },  // wide wash
    { sharpness: 5.4, noise: 0.11, edge: 0.72 },  // fine pigment
  ];

  variants.forEach((v, i) => {
    const cx = (i % GRID) * CELL + CELL / 2;
    const cy = Math.floor(i / GRID) * CELL + CELL / 2;
    const R = CELL / 2 - 2;

    const img = ctx.createImageData(CELL, CELL);
    const data = img.data;
    for (let y = 0; y < CELL; y++) {
      for (let x = 0; x < CELL; x++) {
        const dx = (x - CELL / 2) / R;
        const dy = (y - CELL / 2) / R;
        const r = Math.sqrt(dx * dx + dy * dy);
        const idx0 = (y * CELL + x) * 4;
        if (r > 1) {
          data[idx0 + 3] = 0;
          continue;
        }
        // Gaussian falloff — monochrome intensity
        const g = Math.exp(-r * r * v.sharpness) * v.edge;
        // Sub-pixel pigment noise — breaks the clean disk look
        const n =
          (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        const noise = (n - Math.floor(n)) * v.noise;

        // RGB stores 1-based "shade darkness" (255 = fully dark pigment)
        // Alpha carries the mark strength. Tint happens in the shader.
        const shade = Math.min(1.0, g + noise * 0.6);
        const rgb = Math.round(shade * 255);
        data[idx0 + 0] = rgb;
        data[idx0 + 1] = rgb;
        data[idx0 + 2] = rgb;
        data[idx0 + 3] = Math.round(shade * 255);
      }
    }
    ctx.putImageData(img, cx - CELL / 2, cy - CELL / 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

let __splatAtlas: THREE.Texture | null = null;
function getSplatAtlas(): THREE.Texture {
  if (!__splatAtlas) __splatAtlas = buildSplatAtlas();
  return __splatAtlas;
}

// ─────────────────────────────────────────────────────────────
// Shaders — sample atlas by aVariant, tint by aHue, alpha-darken paper.
// ─────────────────────────────────────────────────────────────
const VERT = /* glsl */ `
  uniform float uTime;
  attribute float aSize;
  attribute float aSeed;
  attribute float aVariant;
  attribute vec3 aHue;
  varying float vSeed;
  varying vec3 vHue;
  varying float vVariant;
  varying float vDepth;

  void main() {
    vSeed = aSeed;
    vHue = aHue;
    vVariant = aVariant;
    vec3 p = position;
    // Slow architectural drift — very small amplitude, feels like paper breathing
    p.y += sin(uTime * 0.07 + aSeed * 6.28) * 0.14;
    p.x += cos(uTime * 0.05 + aSeed * 4.71) * 0.10;
    p.z += sin(uTime * 0.04 + aSeed * 3.14) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_PointSize = aSize * (280.0 / vDepth);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uAtlas;
  uniform float uTime;
  varying float vSeed;
  varying vec3 vHue;
  varying float vVariant;
  varying float vDepth;

  void main() {
    // Pick atlas cell (2x2)
    float v = floor(vVariant * 4.0);
    float col = mod(v, 2.0);
    float row = floor(v / 2.0);
    vec2 uv = gl_PointCoord * 0.5 + vec2(col, row) * 0.5;
    vec4 tex = texture2D(uAtlas, uv);
    if (tex.a < 0.02) discard;

    // Tint the pigment — vHue carries graphite (dark) or lavender wash
    vec3 pigment = vHue;

    // Depth fade: distant splats disappear into the paper, near splats
    // read as a faint pigment mark. Ceiling kept low (0.14) — this is
    // atmosphere, not clutter.
    float depthFade = smoothstep(30.0, 4.0, vDepth);
    float alpha = tex.a * (0.05 + 0.14 * depthFade);

    // Output: pigment on paper. Normal blend, premultiplied-style.
    gl_FragColor = vec4(pigment, alpha);
  }
`;

// v0.19 White System palette — graphite + substrate + lavender wash.
// Each splat picks one; probability biases toward graphite so the
// field reads architectural, not decorative.
const PALETTE: THREE.Color[] = [
  new THREE.Color('#1E1E1E'), // bone
  new THREE.Color('#1E1E1E'),
  new THREE.Color('#2B2B2B'), // substrate
  new THREE.Color('#2B2B2B'),
  new THREE.Color('#3A3A3A'), // near-graphite
  new THREE.Color('#B3B2DA'), // lavender wash
  new THREE.Color('#B3B2DA'),
  new THREE.Color('#9A99C4'), // deeper lavender
];

function makePositions(count: number) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);
  const variants = new Float32Array(count);
  const hues = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Spherical shell distribution, biased toward horizon plane
    const r = 4.5 + Math.random() * 11;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1) * 0.75 + Math.PI * 0.15;
    positions[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.cos(phi) * r * 0.55 + 1.7;
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;

    // Bimodal size — most small pigment marks, a few larger washes
    const roll = Math.random();
    sizes[i] =
      roll < 0.82
        ? 4 + Math.random() * 8
        : 14 + Math.random() * 22;
    seeds[i] = Math.random();
    variants[i] = Math.random() * 0.999;
    const c = PALETTE[(Math.random() * PALETTE.length) | 0];
    hues[i * 3 + 0] = c.r;
    hues[i * 3 + 1] = c.g;
    hues[i * 3 + 2] = c.b;
  }
  return { positions, sizes, seeds, variants, hues };
}

export function SplatField({ count = 260 }: { count?: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const { geometry, material } = useMemo(() => {
    const { positions, sizes, seeds, variants, hues } = makePositions(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    g.setAttribute('aVariant', new THREE.BufferAttribute(variants, 1));
    g.setAttribute('aHue', new THREE.BufferAttribute(hues, 3));

    const m = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uAtlas: { value: getSplatAtlas() },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      // Normal blend so pigment settles into paper (additive on white erases).
      blending: THREE.NormalBlending,
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <points
      ref={(p) => {
        if (p) matRef.current = (p as THREE.Points).material as THREE.ShaderMaterial;
      }}
    >
      <primitive object={geometry} attach="geometry" />
      <primitive object={material} attach="material" />
    </points>
  );
}
