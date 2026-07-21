/**
 * COHESION SYNERGY — Sigil Field (supersedes PhotonOrbs)
 *
 * The nine COHZN carriers as glowing 3D disc-orbs standing in a corridor —
 * the 3D counterpart of the circular DOM ring buttons: a glossy white
 * lens (squashed sphere) with the carrier's glyph raised off its face and
 * a soft lavender aura behind it, so each reads as a spherical glowing
 * sigil rather than architecture. The intro's scroll journey (ScrollClock
 * + the sigil-* perspectives) walks the camera down the corridor past
 * each one; the name/meaning copy is NOT in-scene text — it's the DOM
 * cinematic reveal in IntroJourneyHUD, in the site's own fonts.
 *
 * Click/hover stays on SpatialNavV17's DOM ring buttons — these are
 * scenery, not raycast targets.
 */
'use client';
import { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import {
  CARRIERS,
  sigilCorridorPosition,
  sigilCorridorFacing,
} from '@/lib/v17/carriers';

const INK = '#1E1E1E';
const LENS = '#F4F3F7';
const AURA = '#B3B2DA';

/** Soft radial aura texture, generated once — lavender wash fading to
 * transparent, the White System's "glow on paper". */
function useAuraTexture(): THREE.Texture {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(179,178,218,0.85)');
    g.addColorStop(0.45, 'rgba(179,178,218,0.35)');
    g.addColorStop(1, 'rgba(179,178,218,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function SigilOrb({ index }: { index: number }) {
  const carrier = CARRIERS[index];
  const position = sigilCorridorPosition(index);
  const facing = sigilCorridorFacing(index);
  const glyphTexture = useTexture(carrier.glyph);
  const auraTexture = useAuraTexture();

  return (
    <group position={position} rotation={[0, facing, 0]}>
      {/* Aura — soft lavender glow behind the lens */}
      <mesh position={[0, 0, -0.3]}>
        <planeGeometry args={[2.6, 2.6]} />
        <meshBasicMaterial
          map={auraTexture}
          transparent
          depthWrite={false}
          color={AURA}
        />
      </mesh>

      {/* Lens body — squashed sphere, glossy white, reads as a 3D disc-orb */}
      <mesh scale={[1, 1, 0.38]}>
        <sphereGeometry args={[0.78, 48, 48]} />
        <meshStandardMaterial color={LENS} roughness={0.28} metalness={0.06} />
      </mesh>

      {/* Equator rim — graphite hairline echoing the DOM button border */}
      <mesh>
        <torusGeometry args={[0.78, 0.006, 12, 96]} />
        <meshBasicMaterial color={INK} transparent opacity={0.35} />
      </mesh>

      {/* Glyph — raised off the lens face; a slightly larger ink-tinted
          copy sits a hair behind it so the emblem reads embossed, not
          printed flat. */}
      <mesh position={[0, 0, 0.315]}>
        <planeGeometry args={[0.86, 0.86]} />
        <meshBasicMaterial
          map={glyphTexture}
          transparent
          opacity={0.28}
          color={INK}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.335]}>
        <planeGeometry args={[0.82, 0.82]} />
        <meshBasicMaterial map={glyphTexture} transparent depthWrite={false} />
      </mesh>

      {/* Grade ring — ties the floating orb to the ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.42, 0]}>
        <ringGeometry args={[0.55, 0.57, 48]} />
        <meshBasicMaterial color={INK} transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

export function SigilField() {
  return (
    <>
      {CARRIERS.map((c, i) => (
        <SigilOrb key={c.id} index={i} />
      ))}
    </>
  );
}
