'use client';

/**
 * COHESION SYNERGY — /world (White System spatial world, v0.19c restored)
 *
 * Persistent WorldCanvasV17 scene: circular pod campus, rotating 3D hero
 * CO-mark, nine ink/lavender specimen orbs, white ink-on-paper water.
 * Navigation is click-driven (SpatialNavV17 dollies the camera via
 * CameraRig + lib/v16/perspectives and opens a deck card overlay), not
 * scroll-driven.
 *
 * Entry discipline (kept from the v0.20 gating fix):
 *   • Nothing on this route mounts until the visitor has committed at the
 *     EntryGate on /. Direct hits to /world bounce to / first.
 *   • The R3F canvas is dynamic + ssr:false and mounts exactly once, after
 *     the gate. DPR capped [1, 1.5]; water quality + splat field are
 *     probed from device capability rather than hardcoded (see
 *     components/v17/WorldCanvasV17.tsx).
 */

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useWorld } from '@/lib/v16/store';
import { SpatialNavV17 } from '@/components/v17/hud/SpatialNavV17';
import { WorldCardOverlayV17 } from '@/components/v17/hud/WorldCardOverlayV17';

const WorldCanvasV17 = dynamic(
  () => import('@/components/v17/WorldCanvasV17').then((m) => m.WorldCanvasV17),
  { ssr: false, loading: () => <CanvasLoading /> }
);

const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

function CanvasLoading() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: '#FFFFFF',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div
        style={{
          fontFamily: MONO,
          fontSize: 10,
          letterSpacing: 4,
          color: 'rgba(30,30,30,0.45)',
          textTransform: 'uppercase',
        }}
      >
        FORMING THE FIELD…
      </div>
    </div>
  );
}

export default function WorldPage() {
  const router = useRouter();
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const [checked, setChecked] = useState(false);

  // Gate discipline — landing shows first, always.
  useEffect(() => {
    if (!enteredWorld) {
      router.replace('/');
    } else {
      setChecked(true);
    }
  }, [enteredWorld, router]);

  if (!checked) {
    return (
      <main
        style={{
          position: 'fixed',
          inset: 0,
          background: '#FFFFFF',
        }}
      />
    );
  }

  return (
    <main style={{ position: 'relative', background: '#FFFFFF', color: '#1E1E1E', minHeight: '100vh' }}>
      <WorldCanvasV17 />
      <SpatialNavV17 />
      <WorldCardOverlayV17 />
    </main>
  );
}
