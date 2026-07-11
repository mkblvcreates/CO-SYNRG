/**
 * SYNERG v0.8 — 18-section spatialOS spine with TWO-STAGE climax.
 *
 * One persistent 3D underwater world; every section is a frosted-glass
 * spatial card anchored to a world position.
 *
 * Narrative arc:
 *   Act I  (sections 1–2)    — lateral drift around the chrome CO mark; intro
 *   Act Ia (sections 3–4)    — PREVIEW CRACK: CO mark partially fractures,
 *                                the microcampus interior hints through the
 *                                cracks, then re-seals as the user scrolls on.
 *                                This plants the breakthrough seed early so
 *                                users who never reach the full climax still
 *                                feel the system reveal itself.
 *   Act Ib (sections 5–11)   — continued lateral drift; the programmatic and
 *                                civic-readiness layers of the platform.
 *   Act II (section 12)      — FULL CLIMAX: CO mark fully fractures, camera
 *                                drops, micro-campus rises from the depths,
 *                                CO pieces reassemble as a crown above it.
 *   Act III (sections 13–18) — RESOLUTION: with the campus standing as the
 *                                physical synthesis, the remaining sections
 *                                read as the deployment story — partnership,
 *                                investor, ecosystem, council, field notes,
 *                                final join.
 *
 * This file is the single source of truth for:
 *   - Section order, hash anchors, eyebrows, titles
 *   - World anchor positions (where each card sits in 3D space)
 *   - Camera waypoints (where the camera sits while reading each card)
 *
 * Position convention:
 *   - CO mark sits at [0, -0.4, -1.3]
 *   - Camera Act I orbits CO mark on a flattened ellipse in XZ plane
 *   - Cards anchor offset to the side of the camera so they read
 *     against the CO mark in peripheral view (background)
 */

export type Vec3 = [number, number, number];

export interface CameraWaypoint {
  /** Camera world position */
  position: Vec3;
  /** Look-at target world position */
  target: Vec3;
  /** Optional camera roll for cinematic feel */
  roll?: number;
}

export interface SectionAnchor {
  /** 1-based ordinal */
  index: number;
  /** Hash anchor (without #) — '' for the home top section */
  hash: string;
  /** Short eyebrow line (UPPERCASE) */
  eyebrow: string;
  /** Card headline */
  title: string;
  /** Short summary used by the section navigator command palette */
  blurb: string;
  /** World position where the card anchors (HTML overlay reads this) */
  anchor: Vec3;
  /** Camera position for this beat */
  camera: CameraWaypoint;
  /** Card side relative to camera viewport */
  side: 'left' | 'right' | 'center';
  /** Optional accent: 'signal' adds the indigo ring */
  accent?: 'signal' | 'chrome' | 'crown';
}

/* --------------------------------------------------------------------
 * Two-stage climax markers — read by SpatialScrollSystem so it knows
 * which segments fire the preview crack vs. the full Act II climax.
 * Indices are 1-based and refer to the .index field, not array index.
 * -------------------------------------------------------------------- */

export const PREVIEW_CRACK_START_INDEX = 3;   // CO-LABS / SYNRG
export const PREVIEW_CRACK_END_INDEX = 4;     // SYNERGY LIVING
export const FULL_CLIMAX_INDEX = 12;          // THE PILOT — MICRO-CAMPUS

/* --------------------------------------------------------------------
 * Camera path — large flattened ellipse around the CO mark.
 * We parametrize positions on a wide arc so the mark is always
 * visible in peripheral view of the camera.
 * -------------------------------------------------------------------- */

const CO: Vec3 = [0, -0.4, -1.3];

/**
 * Build a lateral-drift waypoint on an arc around the CO mark.
 *   theta — angle around mark in XZ plane (radians)
 *   radius — distance from mark
 *   height — camera y
 *   yLook — look target y
 *   roll — optional camera roll
 */
function lateralCamera(theta: number, radius: number, height: number, yLook = -0.4, roll = 0): CameraWaypoint {
  const x = CO[0] + Math.sin(theta) * radius;
  const z = CO[2] + Math.cos(theta) * radius;
  return {
    position: [x, height, z],
    target: [CO[0], yLook, CO[2]],
    roll,
  };
}

/**
 * Card anchor: a point in world space *beside* the camera's look ray,
 * offset perpendicular so the card reads next to the CO mark, not over it.
 */
function anchorBeside(theta: number, radius: number, height: number, side: 'left' | 'right'): Vec3 {
  // Perpendicular to the radial direction
  const sign = side === 'left' ? -1 : 1;
  const px = CO[0] + Math.sin(theta) * (radius * 0.55) + Math.cos(theta) * sign * 1.6;
  const pz = CO[2] + Math.cos(theta) * (radius * 0.55) - Math.sin(theta) * sign * 1.6;
  return [px, height + 0.05, pz];
}

/* --------------------------------------------------------------------
 * The 18 sections.
 * -------------------------------------------------------------------- */

export const SECTIONS: SectionAnchor[] = [
  // 01 — HOME / EMERGE TOGETHER hero — camera holds in front of CO mark
  {
    index: 1,
    hash: '',
    eyebrow: 'COHESION SYNERGY · WELLNESS + CIVIC COHESION',
    title: 'EMERGE TOGETHER',
    blurb: 'The integrated platform for WEL + COHESION. Regenerative civic infrastructure for the next chapter.',
    anchor: [0, 0.2, 2.4],
    camera: { position: [0, 0.6, 5.0], target: CO },
    side: 'center',
    accent: 'chrome',
  },
  // 02 — HUBS — drift right
  {
    index: 2,
    hash: 'hubs',
    eyebrow: 'COHESION SYNERGY WELLNESS HUBS',
    title: 'Civic R&D incubator and micro-campus layer.',
    blurb: 'Deployable civic centers rooted in regenerative futures, applied research, and continuum-of-care infrastructure.',
    anchor: anchorBeside(0.55, 4.6, 0.4, 'right'),
    camera: lateralCamera(0.55, 4.6, 0.55),
    side: 'right',
    accent: 'signal',
  },
  // 03 — CO-LABS / SYNRG — drift further right
  {
    index: 3,
    hash: 'colabs-synrg',
    eyebrow: 'CO-LABS® · SYNRG® R&D TECH',
    title: 'A spatial operating network for real teams.',
    blurb: 'Project rooms, asset maps, capital alignment, and ORBITL routing for civic innovation teams.',
    anchor: anchorBeside(1.10, 4.4, 0.3, 'right'),
    camera: lateralCamera(1.10, 4.4, 0.45),
    side: 'right',
  },
  // 04 — SYNERGY LIVING — pull around
  {
    index: 4,
    hash: 'synergy-living',
    eyebrow: 'SYNERGY LIVING + COLLABORATIVE AI',
    title: 'Living systems for restoration, workforce, and shared intelligence.',
    blurb: 'Residency, continuum-of-care housing logic, AI-assisted support, and shared civic amenities.',
    anchor: anchorBeside(1.65, 4.2, 0.2, 'left'),
    camera: lateralCamera(1.65, 4.2, 0.35),
    side: 'left',
  },
  // 05 — WELLNESS
  {
    index: 5,
    hash: 'wellness',
    eyebrow: 'COHESION WELLNESS',
    title: 'Biometric intelligence meets restorative civic care.',
    blurb: 'Cultural wellness, neural wellness, public health alignment, and WEL9-informed programming.',
    anchor: anchorBeside(2.20, 4.4, 0.1, 'left'),
    camera: lateralCamera(2.20, 4.4, 0.25),
    side: 'left',
  },
  // 06 — FACE Market
  {
    index: 6,
    hash: 'face-market',
    eyebrow: 'FACE MARKET®',
    title: 'The New Urban marketplace for cultural circulation.',
    blurb: 'Fashion, Arts, Culture, Entertainment — a public interface for creator economies and civic storytelling.',
    anchor: anchorBeside(2.75, 4.6, 0.2, 'right'),
    camera: lateralCamera(2.75, 4.6, 0.4),
    side: 'right',
    accent: 'signal',
  },
  // 07 — Synergy Pods
  {
    index: 7,
    hash: 'synergy-pods',
    eyebrow: 'SYNERGY PODS — INITIALIZING',
    title: 'A modular onramp loading into the ecosystem.',
    blurb: 'Wellness pods, relief pods, residency pods, market pods, data + command pods. Partner registration only.',
    anchor: anchorBeside(3.30, 4.4, 0.3, 'right'),
    camera: lateralCamera(3.30, 4.4, 0.5),
    side: 'right',
  },
  // 08 — Community Asset Map
  {
    index: 8,
    hash: 'asset-map',
    eyebrow: 'COMMUNITY ASSET MAP',
    title: 'Map what exists. Reveal what is missing. Align what can help.',
    blurb: 'A live public directory for civic wellness, relief, upward mobility, cultural resources, and landbank intelligence.',
    anchor: anchorBeside(3.85, 4.2, 0.2, 'left'),
    camera: lateralCamera(3.85, 4.2, 0.35),
    side: 'left',
  },
  // 09 — Landbank + Relief
  {
    index: 9,
    hash: 'landbank',
    eyebrow: 'LANDBANK + RELIEF DIRECTORY',
    title: 'A deployable database for land, relief, restoration, and capital alignment.',
    blurb: 'Sites, needs, partners, mobile assets, emergency resources, and private-capital pathways in one readiness tool.',
    anchor: anchorBeside(4.40, 4.4, 0.1, 'left'),
    camera: lateralCamera(4.40, 4.4, 0.25),
    side: 'left',
  },
  // 10 — Deployable Markets
  {
    index: 10,
    hash: 'markets',
    eyebrow: 'DEPLOYABLE MARKETS · 2026 FRAMEWORK',
    title: 'From major-event visibility to permanent civic infrastructure.',
    blurb: 'Host-city, host-adjacent, New Urban, and international bridge markets aligned to long-term upward mobility.',
    anchor: anchorBeside(4.95, 4.6, 0.2, 'right'),
    camera: lateralCamera(4.95, 4.6, 0.4),
    side: 'right',
    accent: 'signal',
  },
  // 11 — Whitepaper (final reflective beat before the breakthrough)
  {
    index: 11,
    hash: 'whitepaper',
    eyebrow: 'WHITEPAPER',
    title: 'A living civic infrastructure platform for regenerative markets.',
    blurb: 'WEL + COHESION unites wellness, culture, compute, housing, land, relief, workforce, capital, and collaborative intelligence.',
    anchor: anchorBeside(5.50, 4.4, 0.3, 'right'),
    camera: lateralCamera(5.50, 4.4, 0.5),
    side: 'right',
  },
  // 12 — ACT II CLIMAX — Micro-Campus reveal (moved from 18 → 12)
  //      camera drops; the CO mark fully fractures; the microcampus rises
  //      from below; the CO pieces ascend and reassemble as a crown.
  {
    index: 12,
    hash: 'campus',
    eyebrow: 'INFRASTRUCTURE YOU CAN STAND INSIDE',
    title: 'COHESION SYNERGY HUBS',
    blurb: 'CO mark fractures, environment shifts, the micro-campus rises from the depths. The CO pieces reassemble as a crown above the building.',
    anchor: [0, 0.6, 0.0],
    camera: { position: [0, 1.4, 4.6], target: [0, 0.0, 0] },
    side: 'center',
    accent: 'crown',
  },
  // 13 — Partnership (post-climax resolution begins)
  {
    index: 13,
    hash: 'partnership',
    eyebrow: 'PARTNERSHIP',
    title: 'Partnership is the operating system.',
    blurb: 'Seven entry points into the platform — innovation, investment, institutional, implementation, community asset, FACE Market, and advisory.',
    anchor: anchorBeside(6.05, 4.2, 0.2, 'left'),
    camera: lateralCamera(6.05, 4.2, 0.35),
    side: 'left',
  },
  // 14 — Investor Portal
  {
    index: 14,
    hash: 'investor',
    eyebrow: 'INVESTOR PORTAL · PRIVATE',
    title: 'Private capital for regenerative civic infrastructure.',
    blurb: 'Curated opportunity briefs, asset maps, diligence rooms, and phase-based deployment logic for aligned partners.',
    anchor: anchorBeside(6.60, 4.4, 0.1, 'left'),
    camera: lateralCamera(6.60, 4.4, 0.25),
    side: 'left',
    accent: 'signal',
  },
  // 15 — Meet Our Ecosystem
  {
    index: 15,
    hash: 'ecosystem',
    eyebrow: 'MEET OUR ECOSYSTEM',
    title: 'The stewards behind the system.',
    blurb: 'A multi-disciplinary advisory board: governance, capital, real estate, behavioral science, education, engineering, brand, and FACE Market development.',
    anchor: anchorBeside(7.15, 4.6, 0.2, 'right'),
    camera: lateralCamera(7.15, 4.6, 0.4),
    side: 'right',
  },
  // 16 — The Council
  {
    index: 16,
    hash: 'council',
    eyebrow: 'THE COUNCIL',
    title: 'Eight stewardship circles guiding the platform.',
    blurb: 'Founding stewardship, capital, civic + public health, R&D, housing, FACE Market, energy + compute.',
    anchor: anchorBeside(7.70, 4.4, 0.3, 'right'),
    camera: lateralCamera(7.70, 4.4, 0.5),
    side: 'right',
  },
  // 17 — Field Notes
  {
    index: 17,
    hash: 'field-notes',
    eyebrow: 'FIELD NOTES',
    title: 'Signals from the build.',
    blurb: 'Partner updates, market research, civic briefs, asset-map releases, WEL9 learning, and pilot dispatches.',
    anchor: anchorBeside(8.25, 4.2, 0.2, 'left'),
    camera: lateralCamera(8.25, 4.2, 0.35),
    side: 'left',
  },
  // 18 — Join (final CTA)
  {
    index: 18,
    hash: 'join',
    eyebrow: 'JOIN COHESION SYNERGY',
    title: 'Find your place in the build.',
    blurb: 'Nine alignment pathways — partnership, investor, community asset, landbank, wellness, FACE Market, council, deployable market, or ORBITL dashboard.',
    anchor: anchorBeside(8.80, 4.4, 0.1, 'left'),
    camera: lateralCamera(8.80, 4.4, 0.25),
    side: 'left',
    accent: 'signal',
  },
];

/* --------------------------------------------------------------------
 * Public ecosystem mainline (the only items the simplified header shows)
 * -------------------------------------------------------------------- */

export const MAINLINE_NAV: { label: string; hash: string }[] = [
  { label: 'Hubs', hash: 'hubs' },
  { label: 'CO-LABS', hash: 'colabs-synrg' },
  { label: 'Wellness', hash: 'wellness' },
  { label: 'Markets', hash: 'markets' },
  { label: 'Investor', hash: 'investor' },
  { label: 'Ecosystem', hash: 'ecosystem' },
];

/* --------------------------------------------------------------------
 * Helpers
 * -------------------------------------------------------------------- */

export function sectionByHash(hash: string): SectionAnchor | undefined {
  const clean = hash.replace(/^#/, '');
  return SECTIONS.find((s) => s.hash === clean);
}

export function sectionScrollProgress(index1: number): number {
  // Section 1 starts at 0, last section ends at 1
  const total = SECTIONS.length;
  return (index1 - 1) / (total - 1);
}
