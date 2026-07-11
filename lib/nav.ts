import { MAINLINE_NAV } from './sections';

export type NavItem = { label: string; href: string; note?: string };

/**
 * Public mainline header navigation — hash anchors only.
 * The full 18 sections are accessed via scroll on the single-page world.
 */
export const HEADER_NAV: NavItem[] = MAINLINE_NAV.map((n) => ({
  label: n.label,
  href: `/#${n.hash}`,
}));

/** Footer columns also resolve to hash anchors on the single page. */
export const FOOTER_ECOSYSTEM: NavItem[] = [
  { label: 'Synergy Hubs', href: '/#hubs' },
  { label: 'CO-LABS®', href: '/#colabs-synrg' },
  { label: 'SYNRG® R&D Tech', href: '/#colabs-synrg' },
  { label: 'COHESION Wellness', href: '/#wellness' },
  { label: 'FACE Market®', href: '/#face-market' },
  { label: 'Synergy Living', href: '/#synergy-living' },
];

export const FOOTER_PLATFORM: NavItem[] = [
  { label: 'Community Asset Map', href: '/#asset-map' },
  { label: 'Landbank + Relief Directory', href: '/#landbank' },
  { label: 'Investor Portal', href: '/#investor' },
  { label: 'Deployable Markets', href: '/#markets' },
  { label: 'Whitepaper', href: '/#whitepaper' },
  { label: 'The Pilot — Micro-Campus', href: '/#campus' },
];

export const FOOTER_COMPANY: NavItem[] = [
  { label: 'Partnership', href: '/#partnership' },
  { label: 'Meet Our Ecosystem', href: '/#ecosystem' },
  { label: 'The Council', href: '/#council' },
  { label: 'Field Notes', href: '/#field-notes' },
  { label: 'Join / Apply', href: '/#join' },
];

/** Legacy NAV_GROUPS export — kept for any component still importing it. */
export const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  { id: 'platform', label: 'PLATFORM', items: HEADER_NAV },
];
