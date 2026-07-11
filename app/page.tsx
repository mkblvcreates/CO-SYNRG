'use client';

/**
 * COHESION SYNERGY v0.20 — Root landing = EntryGate.
 *
 * The FIRST thing every visitor sees. No 3D mounts here — the world only
 * loads after a pill is pressed. Standard Web Experience lives at
 * /standard (auto-suggested when WebGL2 is unavailable).
 */

import { EntryGate } from '@/components/entry/EntryGate';

export default function HomePage() {
  return <EntryGate />;
}
