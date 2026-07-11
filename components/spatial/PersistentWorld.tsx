'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { UnderwaterSceneHandle } from '@/components/three/UnderwaterScene';
import { SpatialScrollSystem } from './SpatialScrollSystem';

/**
 * PersistentWorld — mounts the underwater 3D scene ONCE at the layout
 * level and keeps it alive for the entire session. The SpatialScrollSystem
 * is wired to the same handle and drives camera/fracture/campus reveal.
 *
 * The canvas is position: fixed, full-viewport, z-index 0. Foreground
 * content scrolls above it; cards layer on top with backdrop-filter.
 */

const UnderwaterScene = dynamic(
  () => import('@/components/three/UnderwaterScene').then((m) => m.UnderwaterScene),
  { ssr: false, loading: () => null },
) as unknown as React.ForwardRefExoticComponent<
  React.RefAttributes<UnderwaterSceneHandle> & {
    className?: string;
    isMobile?: boolean;
  }
>;

export function PersistentWorld() {
  const sceneRef = useRef<UnderwaterSceneHandle | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return (
    <>
      <div
        aria-hidden
        data-persistent-world
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(85% 70% at 50% 20%, #1A3550 0%, #0B1A2C 55%, #060B14 100%)',
        }}
      >
        <UnderwaterScene ref={sceneRef} isMobile={isMobile} className="w-full h-full" />
      </div>
      <SpatialScrollSystem sceneRef={sceneRef} />
    </>
  );
}
