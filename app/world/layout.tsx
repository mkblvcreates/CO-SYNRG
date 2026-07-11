/**
 * COHESION SYNERGY v0.16 — /world layout
 *
 * Isolates /world from the global SiteGate / nav / footer that exist
 * at the root layout. The world route owns its full viewport and chrome.
 */
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'COHESION SYNERGY — World',
  description:
    'COHESION SYNERGY: regenerative civic infrastructure platform — WEL spine, WEL9 economics, SYNERGY Hubs, WEL Stations, Phase 0 origination.',
};

export default function WorldLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-route="world" style={{ position: 'relative' }}>
      {children}
    </div>
  );
}
