'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

/**
 * SOLEA orb — larger single point-cloud whose scale + emissive intensity
 * respond to a live audio RMS value (0..1) passed via props.
 *
 * No external state. No storage. No telemetry. Purely visual.
 */
function OrbCloud({ rmsRef }: { rmsRef: React.MutableRefObject<number> }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const N = 1800;
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      // Fibonacci spiral sphere — even distribution
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      const r = 1.0 + (Math.random() - 0.5) * 0.06;
      arr[i * 3 + 0] = r * Math.cos(theta) * Math.sin(phi);
      arr[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const rms = rmsRef.current;
    // Smooth scale toward 1 + 0.6 * rms
    const target = 1.0 + rms * 0.6;
    const s = THREE.MathUtils.lerp(ref.current.scale.x, target, Math.min(1, delta * 6));
    ref.current.scale.setScalar(s);
    ref.current.rotation.y += delta * 0.08;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        size={0.024}
        sizeAttenuation
        depthWrite={false}
        color={'#FFFFFF'}
        opacity={0.92}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

export function SoleaOrb({ rmsRef }: { rmsRef: React.MutableRefObject<number> }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.55} />
      <pointLight position={[3, 2, 4]} intensity={1.1} color={'#B6C6FF'} />
      <pointLight position={[-3, -2, 2]} intensity={0.6} color={'#0333FF'} />
      <OrbCloud rmsRef={rmsRef} />
    </Canvas>
  );
}
