'use client';

/**
 * LuminousGlobe — submerged wireframe icosahedron as the world center icon.
 * Breathing scale + slow rotation, additive blending, sits above the
 * pavilion field as the symbolic anchor of the federation.
 *
 * NOT a hero centerpiece — sized restrained, treated as a reference object.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type Props = {
  position?: [number, number, number];
  radius?: number;
  detail?: number;          // icosahedron subdivision
  color?: string;
  opacity?: number;
  breathing?: number;       // amplitude of breathing scale
};

export function LuminousGlobe({
  position = [0, 4, 0],
  radius = 2.2,
  detail = 2,
  color = '#9FE4FF',
  opacity = 0.55,
  breathing = 0.012,
}: Props) {
  const wireRef = useRef<THREE.LineSegments>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const wireGeom = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(radius, detail);
    return new THREE.EdgesGeometry(base, 1);
  }, [radius, detail]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (wireRef.current) {
      const s = 1 + Math.sin(t * 0.6) * breathing;
      wireRef.current.scale.setScalar(s);
      wireRef.current.rotation.y = t * 0.05;
      wireRef.current.rotation.x = Math.sin(t * 0.07) * 0.1;
    }
    if (haloRef.current) {
      const s = 1 + Math.sin(t * 0.6 + 0.5) * breathing * 1.8;
      haloRef.current.scale.setScalar(s);
    }
  });

  return (
    <group position={position}>
      {/* soft halo behind */}
      <mesh ref={haloRef}>
        <sphereGeometry args={[radius * 1.18, 24, 24]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* wireframe */}
      {/* @ts-ignore */}
      <lineSegments ref={wireRef} geometry={wireGeom}>
        <lineBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>

      {/* faint inner sphere — gives it body when viewed against bright water */}
      <mesh>
        <sphereGeometry args={[radius * 0.96, 32, 32]} />
        <meshBasicMaterial
          color="#0a3a52"
          transparent
          opacity={0.18}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
