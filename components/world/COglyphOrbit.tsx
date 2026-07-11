'use client';

/**
 * COglyphOrbit — 9 canonical COglyphs in a 3D volumetric orbit around SOLEA.
 *
 * Each glyph:
 *   • Loaded from /glyphs/01..09 PNG sprites (alpha-keyed)
 *   • Mounted on an extruded "tablet" base (thin RoundedBox) for depth
 *   • Faces outward, with subtle billboard tilt toward camera
 *   • Internally lit — small point light embedded behind for warm halo
 *   • Slow orbit on the y-axis at planetary scale (radius 3.6)
 *   • Halo tilt 18° (matches Anchor1 halo plane)
 *
 * 9 is canonical — WEL9 methodology hard constraint.
 *
 * Reveal keyed to window.__driftProgress with per-glyph stagger:
 *   p ∈ [0.06 + i*0.011 ... +0.10] → rise from scatter into slot.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

const GLYPH_COUNT = 9;
// Scaled up so each glyph reads clearly against the SOLEA core
const ORBIT_RADIUS = 5.4;
const ORBIT_TILT = 14 * (Math.PI / 180);  // flatter so glyphs face camera more
const TABLET_W = 1.15;
const TABLET_H = 1.15;
const TABLET_D = 0.10;

const GLYPH_PATHS = [
  '/glyphs/01-crown.png',
  '/glyphs/02-origin.png',
  '/glyphs/03-belonging.png',
  '/glyphs/04-emergence.png',
  '/glyphs/05-return.png',
  '/glyphs/06-blessings.png',
  '/glyphs/07-wholeness.png',
  '/glyphs/08-synergy.png',
  '/glyphs/09-cooperation.png',
];

function slotPosition(i: number): THREE.Vector3 {
  const a = -Math.PI / 2 + (i / GLYPH_COUNT) * Math.PI * 2;
  // Slight flattening so the halo reads as a tilted ring, not a vertical wheel
  return new THREE.Vector3(
    Math.cos(a) * ORBIT_RADIUS,
    Math.sin(a) * ORBIT_RADIUS * 0.55 - 0.2,
    0,
  );
}

function scatterPosition(i: number): THREE.Vector3 {
  const seed = i * 12.9898;
  return new THREE.Vector3(
    Math.sin(seed) * 0.45,
    Math.cos(seed * 1.7) * 0.35 - 2.0,
    Math.sin(seed * 0.7) * 0.35 - 0.4,
  );
}

function COglyphTablet({
  index,
  texture,
  startPos,
  endPos,
}: {
  index: number;
  texture: THREE.Texture;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const glyphMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? window.__driftProgress : 0) ?? 0;

    // Per-glyph reveal — staggered
    const stagger = index * 0.011;
    const start_p = 0.06 + stagger;
    const end_p = start_p + 0.10;
    const assembly = Math.max(0, Math.min(1, (p - start_p) / (end_p - start_p)));
    const e = 1 - Math.pow(1 - assembly, 3); // cubic ease out

    const x = startPos.x + (endPos.x - startPos.x) * e;
    const y = startPos.y + (endPos.y - startPos.y) * e + Math.sin(t * 0.42 + index) * 0.03;
    const z = startPos.z + (endPos.z - startPos.z) * e;
    groupRef.current.position.set(x, y, z);

    // Face the camera (billboard-ish) so each glyph is readable.
    // We counter-rotate against the halo's y-rotation by reading the
    // parent (haloRef) world matrix via the parent group. Since this
    // component only knows the slot angle and the halo rotates, the
    // simplest reliable trick is: keep local rotation tiny and let the
    // halo's gentle rotation carry the glyph past camera. The PlaneGeom
    // already faces +Z which is what the camera sees.
    groupRef.current.rotation.y = Math.sin(t * 0.3 + index) * 0.10;
    groupRef.current.rotation.x = Math.sin(t * 0.4 + index * 0.7) * 0.05;

    // Breathing emissive on glyph face
    if (glyphMatRef.current) {
      const breathe = 1.0 + Math.sin(t * 0.6 + index * 0.5) * 0.18;
      glyphMatRef.current.emissiveIntensity = 0.9 * breathe * e;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Tablet base — PBR for stone/glass reading */}
      <mesh castShadow={false} receiveShadow={false}>
        <boxGeometry args={[TABLET_W, TABLET_H, TABLET_D]} />
        <meshStandardMaterial
          color="#0c2030"
          metalness={0.4}
          roughness={0.35}
          emissive="#0a3a52"
          emissiveIntensity={0.18}
        />
      </mesh>

      {/* Glyph face — texture quad, slightly inset forward */}
      <mesh position={[0, 0, TABLET_D / 2 + 0.001]}>
        <planeGeometry args={[TABLET_W * 0.86, TABLET_H * 0.86]} />
        <meshStandardMaterial
          ref={glyphMatRef}
          map={texture}
          transparent
          alphaTest={0.05}
          emissive="#FFE8B8"
          emissiveMap={texture}
          emissiveIntensity={0.9}
          toneMapped={false}
        />
      </mesh>

      {/* Back face (mirrored) so the glyph reads from both sides as it orbits */}
      <mesh position={[0, 0, -TABLET_D / 2 - 0.001]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[TABLET_W * 0.86, TABLET_H * 0.86]} />
        <meshStandardMaterial
          map={texture}
          transparent
          alphaTest={0.05}
          emissive="#FFE8B8"
          emissiveMap={texture}
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>

      {/* Warm interior glow — small point light behind tablet */}
      <pointLight
        position={[0, 0, -0.08]}
        color="#FFD89A"
        intensity={0.65}
        distance={1.4}
        decay={2}
      />
    </group>
  );
}

export function COglyphOrbit() {
  const haloRef = useRef<THREE.Group>(null);

  // Preload all 9 textures via drei's useTexture (handles caching)
  const textures = useTexture(GLYPH_PATHS) as THREE.Texture[];

  // Configure each texture for proper sRGB
  useMemo(() => {
    textures.forEach((tex) => {
      if (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
      }
    });
  }, [textures]);

  const slots = useMemo(
    () =>
      Array.from({ length: GLYPH_COUNT }, (_, i) => ({
        start: scatterPosition(i),
        end: slotPosition(i),
      })),
    [],
  );

  // Whole orbit rotates slowly post-assembly + tilt locks in during reveal
  useFrame((state) => {
    if (!haloRef.current) return;
    const t = state.clock.elapsedTime;
    const p = (typeof window !== 'undefined' ? window.__driftProgress : 0) ?? 0;
    const assemblyDone = Math.max(0, Math.min(1, (p - 0.16) / 0.06));
    haloRef.current.rotation.y = t * 0.025 * assemblyDone;
    haloRef.current.rotation.x = -ORBIT_TILT * Math.max(0, Math.min(1, (p - 0.06) / 0.10));
  });

  return (
    <group ref={haloRef}>
      {slots.map((s, i) => (
        <COglyphTablet
          key={i}
          index={i}
          texture={textures[i]!}
          startPos={s.start}
          endPos={s.end}
        />
      ))}
    </group>
  );
}
