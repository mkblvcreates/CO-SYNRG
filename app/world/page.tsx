'use client';

/**
 * COHESION SYNERGY — /world (v0.25 — scroll-driven sigil/proof journey)
 *
 * Persistent WorldCanvasV17 scene: rotating 3D hero CO-mark, the nine
 * COHZN sigil medallions (SigilRing), the Proof Architecture building
 * stack, white ink-on-paper water.
 *
 * Entry is now two phases:
 *   1. 'intro' — ScrollClock scrubs the camera through the nine sigils,
 *      the proof-architecture assembly, and a full-building beauty shot
 *      from real scroll (see ScrollClock.tsx + lib/v16/perspectives.ts).
 *      SpatialNavV17's ring menu and the Proof Architecture excursion
 *      button are both hidden during this phase.
 *   2. 'exploration' — once the journey completes, ScrollClock tears
 *      itself down and click-driven nav takes over exactly as before
 *      this journey existed (SpatialNavV17 dollies the camera via
 *      CameraRig + lib/v16/perspectives and opens a deck card overlay).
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
import { ReturnButton } from '@/components/v17/hud/ReturnButton';
import { ProofFlyThroughV17 } from '@/components/v17/hud/ProofFlyThroughV17';
import { ScrollClock } from '@/components/v16/hud/ScrollClock';
import { IntroJourneyHUD } from '@/components/v17/hud/IntroJourneyHUD';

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
  const phase = useWorld((s) => s.phase);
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
      <ScrollClock />
      {/* Scroll target for the intro journey (sigils → proof architecture
          → full-building shot) — only needed while that journey is
          active; unmounting it once exploration begins keeps the page
          from carrying a huge dead-scroll area afterward. Height is a
          flat per-beat multiplier (16 stops), not computed from window
          size, so it's stable across SSR/hydration. */}
      {phase === 'intro' && <div id="world-scroll-proxy" style={{ height: '1600vh' }} />}
      <IntroJourneyHUD />
      <SpatialNavV17 />
      <WorldCardOverlayV17 />
      <ProofFlyThroughV17 />
      <ReturnButton />
    </main>
  );
}
