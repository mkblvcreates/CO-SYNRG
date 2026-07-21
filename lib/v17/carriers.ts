/**
 * COHESION SYNERGY — Nine COHZN Carriers
 *
 * Shared between SpatialNavV17 (the clickable ring HUD) and SigilRing (the
 * 3D constellation, both the intro's monumental sigils and their settled
 * ring markers) so all three surfaces agree on carrier→panel routing and
 * index i always corresponds to CARRIERS[i].
 */

export interface CarrierNavItem {
  id: string;
  label: string;
  glyph: string;
  /** Short definition shown on the sigil during the intro fly-through —
   * verbatim from the COHZN carrier copy already live on /standard. */
  meaning: string;
  /** Deck panel id this carrier opens — several carriers share a panel
   * since there are 9 carriers but 6 navigable deck panels + cover. */
  target: string;
}

export const CARRIERS: CarrierNavItem[] = [
  {
    id: 'crown',
    label: 'Crown',
    glyph: '/glyphs/01-crown.png',
    meaning: 'Sovereignty of the human operating spine — dignity as the first design constraint.',
    target: 'cover',
  },
  {
    id: 'origin',
    label: 'Origin',
    glyph: '/glyphs/02-origin.png',
    meaning: 'Phase 0 origination — the discipline that qualifies a site before capital moves.',
    target: 'strategic-scope',
  },
  {
    id: 'belonging',
    label: 'Belonging',
    glyph: '/glyphs/03-belonging.png',
    meaning: 'The structural welcome — how a Hub reads as owned by the people who use it.',
    target: 'operating-spine',
  },
  {
    id: 'emergence',
    label: 'Emergence',
    glyph: '/glyphs/04-emergence.png',
    meaning: 'Collective intelligence in practice — outcomes that surface from participation.',
    target: 'community-benefit',
  },
  {
    id: 'return',
    label: 'Return',
    glyph: '/glyphs/05-return.png',
    meaning: 'The cycle discipline — capital and outcomes circulating back, not extracting out.',
    target: 'capital-spine',
  },
  {
    id: 'blessings',
    label: 'Our Blessings',
    glyph: '/glyphs/06-blessings.png',
    meaning: 'Reciprocity as infrastructure — what a Hub gives and asks for, designed together.',
    target: 'community-benefit',
  },
  {
    id: 'wholeness',
    label: 'Wholeness',
    glyph: '/glyphs/07-wholeness.png',
    meaning: 'Systems integration — wellness, workforce, culture, and capital as one spine.',
    target: 'wellness-civic',
  },
  {
    id: 'synergy',
    label: 'Synergy',
    glyph: '/glyphs/08-synergy.png',
    meaning: 'Interdependence by design — each carrier strengthens the others.',
    target: 'operating-spine',
  },
  {
    id: 'cooperation',
    label: 'Cooperation',
    glyph: '/glyphs/09-cooperation.png',
    meaning: 'Partnership as operating logic, not overlay.',
    target: 'partner-readiness',
  },
];

/** Corridor layout shared by SigilField (3D medallions) and perspectives.ts
 * (intro camera waypoints) — the nine sigils stand as a pillar corridor
 * (justoperate reference: numbered monoliths flanking a walked path) well
 * away from the CO-mark at the origin and the building stack, so neither
 * is in frame until the journey reaches them. Odd/even sigils alternate
 * left/right of the corridor axis and angle slightly inward toward the
 * approaching camera. */
export const SIGIL_CORRIDOR_X = -14;
export const SIGIL_CORRIDOR_STEP = 3.4;
export const SIGIL_CORRIDOR_START_Z = 9;
const SIGIL_SIDE_OFFSET = 1.5;

export function sigilCorridorPosition(index: number): [number, number, number] {
  const side = index % 2 === 0 ? -1 : 1;
  return [
    SIGIL_CORRIDOR_X + side * SIGIL_SIDE_OFFSET,
    1.45,
    SIGIL_CORRIDOR_START_Z - index * SIGIL_CORRIDOR_STEP,
  ];
}

/** Y-rotation angling the medallion's face toward the corridor axis. */
export function sigilCorridorFacing(index: number): number {
  const side = index % 2 === 0 ? -1 : 1;
  return -side * 0.28;
}
