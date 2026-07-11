/**
 * COHESION SYNERGY v0.16 — WorldCard Content Registry
 *
 * Maps existing page content to spatial WorldCards. Each entry binds a
 * content panel to a scene perspective. Cards open as DOM overlay synced
 * to camera state via Zustand; small spatial markers use R3F <Html>.
 */

export interface WorldCardEntry {
  id: string;
  perspectiveId: string;
  title: string;
  eyebrow: string;
  body: string[];           // paragraph blocks
  bullets?: string[];
  cta?: { label: string; href: string };
  /** flat-route fallback for SEO/diligence/accessibility */
  flatRoute: string;
}

export const worldCards: WorldCardEntry[] = [
  {
    id: 'home',
    perspectiveId: 'arrival',
    title: 'COHESION SYNERGY',
    eyebrow: 'Regenerative civic infrastructure',
    body: [
      'A coordinated platform integrating wellness, compute, culture, workforce, residency, and applied research into deployable micro-campus and hub models.',
      'WEL is the wellness and human-development spine. WEL9 is the regenerative wellness economics and curriculum layer. SYNERGY HUBS are the micro-campus infrastructure. WEL Stations are modular public interface nodes.',
    ],
    bullets: [
      'Phase 0 origination through COHESION ORIGIN GROUP',
      'Capital-ready, civic-compatible, modular by design',
      'Source-grounded, deployable, regenerative',
    ],
    flatRoute: '/',
  },
  {
    id: 'ecosystem',
    perspectiveId: 'cohesion',
    title: 'Ecosystem',
    eyebrow: 'One coordinated layer',
    body: [
      'Eight pillars define the human and civic surface area: wellness, education, culture, workforce, residency, regenerative economics, public-health compatibility, and applied R&D.',
      'Each pillar runs through every Hub and Station. Coordination is the product.',
    ],
    cta: { label: 'Full ecosystem brief', href: '/ecosystem' },
    flatRoute: '/ecosystem',
  },
  {
    id: 'spine',
    perspectiveId: 'spine',
    title: 'Operating Spine',
    eyebrow: 'Six zones, one corridor',
    body: [
      'The spine carries the operating logic through every site: origination, qualification, infrastructure, programming, stewardship, and capital readiness.',
      'Zones are not departments — they are stations along a single corridor each site walks through.',
    ],
    flatRoute: '/the-council',
  },
  {
    id: 'hub',
    perspectiveId: 'hub',
    title: 'SYNERGY Hub',
    eyebrow: 'Wichita pilot',
    body: [
      'The Hub is the micro-campus archetype: a single building that hosts the full pillar stack at neighborhood scale.',
      'The Wichita pilot is the reference deployment — every subsequent Hub inherits its operating template.',
    ],
    cta: { label: 'Read the business plan', href: '/whitepaper' },
    flatRoute: '/whitepaper',
  },
  {
    id: 'campus',
    perspectiveId: 'campus',
    title: 'Campus',
    eyebrow: 'Federation of pods',
    body: [
      'A Campus expands the Hub pattern across a parcel: pods, stations, and shared infrastructure operating as a federated micro-city.',
      'Campus economics extend hub economics — pillar revenue compounds across pod count, residency cohorts, and capital partners.',
    ],
    flatRoute: '/deployable-markets',
  },
  {
    id: 'partnership',
    perspectiveId: 'onramp',
    title: 'Partnership',
    eyebrow: 'Civic + institutional',
    body: [
      'Partnerships are entered through Phase 0 origination — qualification, compliance, and stewardship come before commitments.',
      'We work with civic agencies, anchor institutions, philanthropic capital, and aligned operating partners.',
    ],
    cta: { label: 'Partnership channel', href: '/partnership' },
    flatRoute: '/partnership',
  },
  {
    id: 'investor',
    perspectiveId: 'onramp',
    title: 'Investor / Diligence',
    eyebrow: 'Capital readiness',
    body: [
      'Capital materials are prepared under stewardship protocols. Diligence access is granted to qualified counterparties after Phase 0 qualification.',
      'Stablecoin and traditional capital lanes both supported under compliant structures.',
    ],
    cta: { label: 'Diligence portal', href: '/investor-portal' },
    flatRoute: '/investor-portal',
  },
  {
    id: 'whitepaper',
    perspectiveId: 'hub',
    title: 'Whitepaper',
    eyebrow: 'Operating thesis',
    body: [
      'The whitepaper consolidates the full operating thesis: ecosystem architecture, hub economics, capital structure, civic compatibility, and deployment sequence.',
    ],
    cta: { label: 'Open whitepaper', href: '/whitepaper' },
    flatRoute: '/whitepaper',
  },
  {
    id: 'civic-map',
    perspectiveId: 'campus',
    title: 'Civic Resource Map',
    eyebrow: 'Deployment surface',
    body: [
      'The civic map tracks deployable markets, anchor partners, and qualified parcels under active origination.',
    ],
    cta: { label: 'Open the map', href: '/community-asset-map' },
    flatRoute: '/community-asset-map',
  },
];

export function cardById(id: string): WorldCardEntry | undefined {
  return worldCards.find((c) => c.id === id);
}
