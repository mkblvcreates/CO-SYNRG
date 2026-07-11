'use client';

import { SoleaCore } from './SoleaCore';
import { COglyphOrbit } from './COglyphOrbit';

/**
 * Anchor 1 — ARRIVAL (v0.15 rebuild).
 *
 * Replaces v0.14 LuminousGlobe + Pavilion satellites with:
 *   • SoleaCore — ~12k dense-photon GPU particle cloud + neural halo
 *   • COglyphOrbit — 9 canonical COglyph tablets (3D, PBR, internally lit)
 *     in a tilted halo at planetary scale around SOLEA
 *
 * 9 is canonical — WEL9 methodology hard constraint.
 *
 * All reveal logic is driven by window.__driftProgress inside the child
 * components, so this anchor is now a thin compositor.
 */
export function Anchor1Arrival() {
  return (
    <group position={[0, 0.25, 0]}>
      <SoleaCore position={[0, 0.4, 0]} />
      <COglyphOrbit />
    </group>
  );
}
