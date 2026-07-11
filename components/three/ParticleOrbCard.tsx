'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { ParticleOrb } from './ParticleOrb';

/**
 * ParticleOrbCard — HTML-mountable wrapper around <ParticleOrb />.
 * Renders an isolated <Canvas> sized to its container. Cheap because
 * each card only renders ~280 GPU points with no postprocessing.
 *
 * Use inside advisor/ecosystem cards where a full canvas overlay is
 * impractical. For the main world canvas, use <ParticleOrb /> directly.
 */

interface Props {
  tint?: string;
  size?: number;
  intensity?: number;
  breathPeriod?: number;
  spinPeriod?: number;
  /** Optional ARIA label for accessibility */
  label?: string;
}

export function ParticleOrbCard({
  tint = '#7FB3FF',
  size = 156,
  intensity = 1.0,
  breathPeriod = 5.6,
  spinPeriod = 24,
  label = 'Energy orb',
}: Props) {
  return (
    <div
      aria-label={label}
      role="img"
      style={{
        width: size,
        height: size,
        pointerEvents: 'none',
        position: 'relative',
      }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
          preserveDrawingBuffer: false,
        }}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 1.6], fov: 40 }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ParticleOrb
            tint={tint}
            intensity={intensity}
            breathPeriod={breathPeriod}
            spinPeriod={spinPeriod}
            radius={0.5}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
