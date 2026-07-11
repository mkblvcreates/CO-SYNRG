/**
 * COHESION SYNERGY v0.17 — Underwater Pod Campus
 *
 * Replaces the flat sea-floor plane with a multi-pod micro-campus that
 * sits BELOW the water surface. The camera looks across the water at the
 * pods rising from the firmament floor — six pods (matching the six
 * micro-campus zones) arranged around the hero CO-mark at scene origin.
 *
 * Geometry-only — environment + lighting + caustic projection comes from
 * SceneEnvironment & WaterSurface. Pods are quiet anchor presences,
 * not glowing spectacle.
 */
'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const POD_ZONES = [
  { name: 'Entry Threshold', hue: '#9fd5cc', radius: 8.0, angle: 0 },
  { name: 'Wellness Field', hue: '#e8c98b', radius: 7.4, angle: Math.PI / 3 },
  { name: 'Community Core', hue: '#b8a4d8', radius: 7.8, angle: (2 * Math.PI) / 3 },
  { name: 'Edutainment Surface', hue: '#cfb87a', radius: 7.6, angle: Math.PI },
  { name: 'Economic Interface', hue: '#7fc8b5', radius: 8.2, angle: (4 * Math.PI) / 3 },
  { name: 'Mobility Back-End', hue: '#a9c8d5', radius: 7.5, angle: (5 * Math.PI) / 3 },
];

function Pod({
  position,
  hue,
  index,
}: {
  position: [number, number, number];
  hue: string;
  index: number;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // gentle drift
      groupRef.current.position.y =
        position[1] + Math.sin(t * 0.4 + index * 1.7) * 0.06;
    }
    if (inner.current) {
      inner.current.rotation.y = t * 0.05 + index;
    }
  });

  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: hue,
        emissive: hue,
        emissiveIntensity: 0.18,
        metalness: 0.85,
        roughness: 0.35,
        transparent: true,
        opacity: 0.78,
      }),
    [hue]
  );
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#9bbcc4',
        metalness: 0.0,
        roughness: 0.05,
        transmission: 0.85,
        thickness: 0.6,
        ior: 1.33,
        transparent: true,
        opacity: 0.45,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      }),
    []
  );
  const baseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0a1820',
        metalness: 0.55,
        roughness: 0.6,
      }),
    []
  );

  return (
    <group ref={groupRef} position={position}>
      {/* foundation plinth */}
      <mesh position={[0, -0.45, 0]} castShadow={false} receiveShadow={false}>
        <cylinderGeometry args={[0.75, 0.95, 0.18, 32]} />
        <primitive object={baseMat} attach="material" />
      </mesh>
      {/* pod glass dome */}
      <mesh position={[0, 0.05, 0]}>
        <sphereGeometry args={[0.62, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <primitive object={glassMat} attach="material" />
      </mesh>
      {/* inner luminous ring (zone signature) */}
      <mesh ref={inner} position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.018, 12, 64]} />
        <primitive object={ringMat} attach="material" />
      </mesh>
      {/* ground-spread soft caustic catch disc */}
      <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 1.5, 48]} />
        <meshBasicMaterial color={hue} transparent opacity={0.08} />
      </mesh>
      {/* connecting filament — vertical spine to surface */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 2.2, 6]} />
        <meshBasicMaterial color={hue} transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

export function PodCampus() {
  const podPositions = useMemo(
    () =>
      POD_ZONES.map((z) => ({
        ...z,
        position: [
          Math.cos(z.angle) * z.radius,
          -2.3, // below surface (water is at y=0, looking down into firmament)
          Math.sin(z.angle) * z.radius,
        ] as [number, number, number],
      })),
    []
  );

  // Connector graph — thin filaments between adjacent pods
  const connectors = useMemo(() => {
    const lines: Array<{ a: [number, number, number]; b: [number, number, number] }> = [];
    for (let i = 0; i < podPositions.length; i++) {
      const a = podPositions[i].position;
      const b = podPositions[(i + 1) % podPositions.length].position;
      lines.push({ a, b });
    }
    return lines;
  }, [podPositions]);

  return (
    <group>
      {/* darker firmament floor — softer than a flat plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.45, 0]} receiveShadow={false}>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial color="#02080d" roughness={0.9} metalness={0.2} />
      </mesh>

      {/* central ceremonial ring around CO-mark */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.39, 0]}>
        <ringGeometry args={[2.6, 2.66, 96]} />
        <meshBasicMaterial color={'#7fb3aa'} transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.38, 0]}>
        <ringGeometry args={[3.4, 3.42, 96]} />
        <meshBasicMaterial color={'#0333FF'} transparent opacity={0.18} />
      </mesh>

      {/* pods */}
      {podPositions.map((p, i) => (
        <Pod key={p.name} position={p.position} hue={p.hue} index={i} />
      ))}

      {/* connectors */}
      {connectors.map((c, i) => (
        <Connector key={i} a={c.a} b={c.b} />
      ))}
    </group>
  );
}

function Connector({
  a,
  b,
}: {
  a: [number, number, number];
  b: [number, number, number];
}) {
  const lineObj = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([...a, ...b], 3)
    );
    const m = new THREE.LineBasicMaterial({
      color: '#0333FF',
      transparent: true,
      opacity: 0.18,
    });
    return new THREE.Line(g, m);
  }, [a, b]);
  return <primitive object={lineObj} />;
}
