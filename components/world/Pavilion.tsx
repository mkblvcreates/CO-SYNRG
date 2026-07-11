'use client';

/**
 * Pavilion — one architecturally distinct lit micro-campus building
 * on a circular plinth, viewed from underwater.
 *
 * Nine archetypes; together they read as a federation that is the same
 * civic spine adapted to local context (per the COHESION operating model).
 *
 * Visual properties:
 *  - Each pavilion sits on a thin circular plinth.
 *  - Warm window emission (#FFE8B8) — the ONLY warm light in the world.
 *  - Cool teal rim from the surrounding water.
 *  - Subtle additive light strand to a center anchor point.
 *
 * Reads from below because we are submerged — silhouettes against the
 * brighter water above + caustic dapple on roofs.
 */

import { useMemo } from 'react';
import * as THREE from 'three';

export type PavilionArchetype =
  | 'dome'         // geodesic — Wellness Field
  | 'cylinder'     // rotunda — Community Core
  | 'rectilinear'  // courthouse — Entry Threshold
  | 'foldedRoof'   // sawtooth — Edutainment Surface
  | 'lantern'      // tower — Hub / pilot (the rise)
  | 'hexagonal'    // honeycomb — Economic Interface
  | 'arched'       // vault — Mobility Backend
  | 'stepped'      // ziggurat — Aura Ceiling
  | 'ring';        // amphitheatre — Council

type Props = {
  archetype: PavilionArchetype;
  position?: [number, number, number];
  scale?: number;
  glow?: number;       // 0-1 warm emission intensity
  visible?: boolean;
};

/* shared materials */
const WARM = '#FFE8B8';
const SHELL = '#5b6b7a';
const PLINTH = '#1a3548';
const RIM = '#9FE4FF';

export function Pavilion({
  archetype,
  position = [0, 0, 0],
  scale = 1,
  glow = 0.75,
  visible = true,
}: Props) {
  const plinthMat = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: PLINTH,
      roughness: 0.55,
      metalness: 0.05,
      emissive: new THREE.Color(RIM),
      emissiveIntensity: 0.04,
    }),
    []
  );

  const shellMat = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: SHELL,
      roughness: 0.42,
      metalness: 0.08,
    }),
    []
  );

  const windowMat = useMemo(
    () => new THREE.MeshBasicMaterial({
      color: WARM,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    }),
    []
  );

  if (!visible) return null;

  return (
    <group position={position} scale={scale}>
      {/* circular plinth */}
      <mesh position={[0, -0.02, 0]} receiveShadow material={plinthMat}>
        <cylinderGeometry args={[1.6, 1.8, 0.18, 48]} />
      </mesh>
      {/* plinth rim glow */}
      <mesh position={[0, 0.075, 0]}>
        <torusGeometry args={[1.6, 0.012, 8, 64]} />
        <meshBasicMaterial color={RIM} transparent opacity={0.55} toneMapped={false} />
      </mesh>

      {/* archetype geometry */}
      {archetype === 'dome' && <Dome shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'cylinder' && <Cylinder shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'rectilinear' && <Rectilinear shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'foldedRoof' && <FoldedRoof shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'lantern' && <Lantern shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'hexagonal' && <Hexagonal shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'arched' && <Arched shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'stepped' && <Stepped shell={shellMat} windowMat={windowMat} glow={glow} />}
      {archetype === 'ring' && <Ring shell={shellMat} windowMat={windowMat} glow={glow} />}
    </group>
  );
}

type MatProps = {
  shell: THREE.MeshStandardMaterial;
  windowMat: THREE.MeshBasicMaterial;
  glow: number;
};

/* ----------------------------- archetypes -------------------------------- */

function Dome({ shell, windowMat, glow }: MatProps) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} material={shell}>
        <sphereGeometry args={[1.05, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* warm interior */}
      <pointLight position={[0, 0.45, 0]} color={WARM} intensity={glow * 0.9} distance={4} />
      {/* ribbon window at base */}
      <mesh position={[0, 0.18, 0]}>
        <torusGeometry args={[1.0, 0.05, 8, 48]} />
        <primitive attach="material" object={windowMat} />
      </mesh>
    </group>
  );
}

function Cylinder({ shell, windowMat, glow }: MatProps) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} material={shell}>
        <cylinderGeometry args={[0.85, 0.95, 1.0, 32]} />
      </mesh>
      {/* roof cap */}
      <mesh position={[0, 1.1, 0]} material={shell}>
        <cylinderGeometry args={[0.55, 0.85, 0.18, 32]} />
      </mesh>
      <pointLight position={[0, 0.55, 0]} color={WARM} intensity={glow * 0.85} distance={3.8} />
      {/* vertical window strips */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.92, 0.55, Math.sin(a) * 0.92]}
            rotation={[0, -a, 0]}
          >
            <planeGeometry args={[0.12, 0.72]} />
            <primitive attach="material" object={windowMat} />
          </mesh>
        );
      })}
    </group>
  );
}

function Rectilinear({ shell, windowMat, glow }: MatProps) {
  return (
    <group>
      <mesh position={[0, 0.5, 0]} material={shell}>
        <boxGeometry args={[2.2, 0.9, 1.3]} />
      </mesh>
      <pointLight position={[0, 0.5, 0]} color={WARM} intensity={glow * 0.95} distance={4.2} />
      {/* long window band front */}
      <mesh position={[0, 0.5, 0.66]}>
        <planeGeometry args={[1.85, 0.42]} />
        <primitive attach="material" object={windowMat} />
      </mesh>
      <mesh position={[0, 0.5, -0.66]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.85, 0.42]} />
        <primitive attach="material" object={windowMat} />
      </mesh>
    </group>
  );
}

function FoldedRoof({ shell, windowMat, glow }: MatProps) {
  // sawtooth roof — 4 tilted panels
  return (
    <group>
      <mesh position={[0, 0.35, 0]} material={shell}>
        <boxGeometry args={[2.0, 0.55, 1.1]} />
      </mesh>
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh
          key={i}
          position={[-0.75 + i * 0.5, 0.85, 0]}
          rotation={[0, 0, Math.PI / 8]}
          material={shell}
        >
          <boxGeometry args={[0.45, 0.5, 1.1]} />
        </mesh>
      ))}
      <pointLight position={[0, 0.55, 0]} color={WARM} intensity={glow * 0.8} distance={3.6} />
      {/* clerestory strips between sawtooth */}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh
          key={`w${i}`}
          position={[-0.5 + i * 0.5, 0.78, 0.56]}
        >
          <planeGeometry args={[0.3, 0.32]} />
          <primitive attach="material" object={windowMat} />
        </mesh>
      ))}
    </group>
  );
}

function Lantern({ shell, windowMat, glow }: MatProps) {
  // Wichita pilot — the rise. Tower with prominent lantern crown.
  return (
    <group>
      {/* base */}
      <mesh position={[0, 0.45, 0]} material={shell}>
        <boxGeometry args={[1.4, 0.8, 1.4]} />
      </mesh>
      {/* mid */}
      <mesh position={[0, 1.15, 0]} material={shell}>
        <boxGeometry args={[1.05, 0.55, 1.05]} />
      </mesh>
      {/* crown lantern — emissive */}
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[0.78, 0.32, 0.78]} />
        <meshBasicMaterial color={WARM} transparent opacity={0.95} toneMapped={false} />
      </mesh>
      {/* spire */}
      <mesh position={[0, 1.92, 0]} material={shell}>
        <coneGeometry args={[0.12, 0.32, 8]} />
      </mesh>
      <pointLight position={[0, 1.6, 0]} color={WARM} intensity={glow * 1.4} distance={6} />
      {/* base windows */}
      <mesh position={[0, 0.45, 0.71]}>
        <planeGeometry args={[1.1, 0.4]} />
        <primitive attach="material" object={windowMat} />
      </mesh>
    </group>
  );
}

function Hexagonal({ shell, windowMat, glow }: MatProps) {
  return (
    <group>
      <mesh position={[0, 0.45, 0]} material={shell}>
        <cylinderGeometry args={[1.05, 1.05, 0.85, 6]} />
      </mesh>
      <mesh position={[0, 0.95, 0]} material={shell}>
        <cylinderGeometry args={[0.55, 1.05, 0.18, 6]} />
      </mesh>
      <pointLight position={[0, 0.5, 0]} color={WARM} intensity={glow * 0.88} distance={3.8} />
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 1.06, 0.45, Math.sin(a) * 1.06]}
            rotation={[0, -a + Math.PI / 2, 0]}
          >
            <planeGeometry args={[0.78, 0.5]} />
            <primitive attach="material" object={windowMat} />
          </mesh>
        );
      })}
    </group>
  );
}

function Arched({ shell, windowMat, glow }: MatProps) {
  // half-cylinder vault
  return (
    <group>
      <mesh position={[0, 0.55, 0]} rotation={[0, 0, 0]} material={shell}>
        <cylinderGeometry args={[0.75, 0.75, 1.8, 24, 1, false, 0, Math.PI]} />
      </mesh>
      {/* end caps */}
      <mesh position={[0.9, 0.55, 0]} rotation={[0, 0, -Math.PI / 2]} material={shell}>
        <cylinderGeometry args={[0.75, 0.75, 0.02, 24, 1, false, 0, Math.PI]} />
      </mesh>
      <mesh position={[-0.9, 0.55, 0]} rotation={[0, 0, -Math.PI / 2]} material={shell}>
        <cylinderGeometry args={[0.75, 0.75, 0.02, 24, 1, false, 0, Math.PI]} />
      </mesh>
      <pointLight position={[0, 0.55, 0]} color={WARM} intensity={glow * 0.85} distance={3.8} />
      {/* end arch window */}
      <mesh position={[0.91, 0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.62, 24, 0, Math.PI]} />
        <primitive attach="material" object={windowMat} />
      </mesh>
      <mesh position={[-0.91, 0.55, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <circleGeometry args={[0.62, 24, 0, Math.PI]} />
        <primitive attach="material" object={windowMat} />
      </mesh>
    </group>
  );
}

function Stepped({ shell, windowMat, glow }: MatProps) {
  // ziggurat — 3 stepped levels
  return (
    <group>
      <mesh position={[0, 0.3, 0]} material={shell}>
        <boxGeometry args={[1.8, 0.5, 1.8]} />
      </mesh>
      <mesh position={[0, 0.75, 0]} material={shell}>
        <boxGeometry args={[1.3, 0.4, 1.3]} />
      </mesh>
      <mesh position={[0, 1.1, 0]} material={shell}>
        <boxGeometry args={[0.75, 0.3, 0.75]} />
      </mesh>
      <pointLight position={[0, 0.7, 0]} color={WARM} intensity={glow * 0.9} distance={4} />
      {/* window bands */}
      {[0.3, 0.75, 1.1].map((y, i) => (
        <mesh key={i} position={[0, y, 0.91 - i * 0.27]}>
          <planeGeometry args={[1.5 - i * 0.5, 0.18]} />
          <primitive attach="material" object={windowMat} />
        </mesh>
      ))}
    </group>
  );
}

function Ring({ shell, windowMat, glow }: MatProps) {
  // amphitheatre / open ring
  return (
    <group>
      <mesh position={[0, 0.35, 0]} material={shell}>
        <torusGeometry args={[0.95, 0.28, 12, 36]} />
      </mesh>
      {/* central altar */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.35, 0.4, 0.4, 24]} />
        <meshBasicMaterial color={WARM} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.4, 0]} color={WARM} intensity={glow * 1.05} distance={4.5} />
    </group>
  );
}
