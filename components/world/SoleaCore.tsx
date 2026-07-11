'use client';

/**
 * SoleaCore — dense-photon LED particle cloud replacing the wireframe globe.
 *
 * Renders a planetary-scale core of ~12k GPU-instanced point sprites with:
 *   • Spherical photon distribution (Fibonacci lattice → uniform coverage)
 *   • Per-particle radial breathing + slow swirl on the y-axis
 *   • Emissive additive blending — bloom-friendly (Bloom in WorldCanvas reads
 *     luminance > 0.85, so we run sprite alpha hot)
 *   • Soft inner halo (sprite + back-side shell) producing the
 *     "neural volumetric halo" feel without true volumetrics
 *
 * Built for the dual-canvas content layer (WebGL2). Renders fully transparent
 * over the atmosphere canvas. Reveal keyed to window.__driftProgress p∈[0..0.06].
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const PHOTON_COUNT = 18000;
const CORE_RADIUS = 2.2;       // scaled up so it reads as a true planetary body
const RADIAL_JITTER = 0.22;    // ±22% shell thickness — thicker photon cloud

function fibonacciSphere(samples: number): Float32Array {
  // Uniform sphere sampling via golden-angle Fibonacci lattice
  const out = new Float32Array(samples * 3);
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < samples; i++) {
    const y = 1 - (i / (samples - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = phi * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    // Apply shell jitter so it reads as a thick photon cloud, not a shell
    const jitter = 1 + (Math.sin(i * 13.37) * 0.5) * RADIAL_JITTER;
    out[i * 3 + 0] = x * CORE_RADIUS * jitter;
    out[i * 3 + 1] = y * CORE_RADIUS * jitter;
    out[i * 3 + 2] = z * CORE_RADIUS * jitter;
  }
  return out;
}

function buildSpriteTexture(): THREE.Texture {
  // Build a circular soft-falloff sprite once, share across all particles
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(220,240,255,0.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function SoleaCore({
  position = [0, 0.4, 0] as [number, number, number],
}: {
  position?: [number, number, number];
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = fibonacciSphere(PHOTON_COUNT);
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Per-particle color — slight cyan/white variation for organic feel
    const colors = new Float32Array(PHOTON_COUNT * 3);
    for (let i = 0; i < PHOTON_COUNT; i++) {
      const t = (i % 100) / 100;
      // Mix between #9FE4FF (cyan) and #FFFFFF (pure white)
      colors[i * 3 + 0] = 0.62 + (1 - 0.62) * t;
      colors[i * 3 + 1] = 0.89 + (1 - 0.89) * t;
      colors[i * 3 + 2] = 1.0;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Per-particle phase for breathing — packed as a single float per point
    const phases = new Float32Array(PHOTON_COUNT);
    for (let i = 0; i < PHOTON_COUNT; i++) phases[i] = Math.random() * Math.PI * 2;
    g.setAttribute('phase', new THREE.BufferAttribute(phases, 1));
    return g;
  }, []);

  const spriteTex = useMemo(() => buildSpriteTexture(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? window.__driftProgress : 0) ?? 0;
    // Reveal during first 0.06 of drift progress
    const reveal = Math.max(0, Math.min(1, p / 0.06));

    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.04;
      // Subtle wobble — gives the core a living quality
      pointsRef.current.rotation.x = Math.sin(t * 0.18) * 0.04;
      pointsRef.current.scale.setScalar(reveal);
    }
    if (matRef.current) {
      // Breathing — overall opacity oscillates softly
      matRef.current.opacity = (0.85 + Math.sin(t * 0.6) * 0.08) * reveal;
      // Particle size bumped so individual photons read at planetary scale
      matRef.current.size = 0.075 + Math.sin(t * 0.85) * 0.006;
    }
    if (haloRef.current) {
      const breathe = 1.0 + Math.sin(t * 0.45) * 0.02;
      haloRef.current.scale.setScalar(breathe * reveal);
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      if (mat) mat.opacity = 0.18 * reveal;
    }
  });

  return (
    <group position={position}>
      {/* Outer neural halo — large back-side shell with additive emission */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[CORE_RADIUS * 1.28, 48, 48]} />
        <meshBasicMaterial
          color="#7DD3FC"
          transparent
          opacity={0.22}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Core photon cloud */}
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          ref={matRef}
          size={0.045}
          map={spriteTex}
          alphaMap={spriteTex}
          vertexColors
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
          toneMapped={false}
        />
      </points>

      {/* Innermost emission seed — bloom anchor at the heart */}
      <mesh>
        <sphereGeometry args={[0.46, 24, 24]} />
        <meshBasicMaterial
          color="#E8F6FF"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
