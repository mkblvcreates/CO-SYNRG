/**
 * COHESION SYNERGY — Proof Architecture: Building Level Stack
 *
 * The R&D micro-campus's six stacked levels (partner deck, "Replicable
 * Operating Model + Level Orientation"). Drives both the 3D BuildingStack
 * proxy geometry and the floating level callout in the world HUD.
 *
 * Array order is bottom-to-top (B2 first) to match how the slabs stack in
 * world space; the fly-through visits them top-to-bottom (L4 → B2), i.e.
 * in reverse of this array.
 */

export interface BuildingLevel {
  id: string;
  code: string;
  label: string;
  detail: string;
  /** relative slab height (world units) */
  height: number;
  /** relative slab half-width/footprint (world units) */
  footprint: number;
}

export const BUILDING_LEVELS: BuildingLevel[] = [
  { id: 'b2', code: 'B2', label: 'Deep Lab + Micro Data Center', detail: 'Compute core / energy + storage', height: 0.58, footprint: 1.55 },
  { id: 'b1', code: 'B1', label: 'Service + Parking + Logistics', detail: 'Service deck / parking + logistics', height: 0.56, footprint: 1.6 },
  { id: 'l1', code: 'L1', label: 'WEL Entry + Cohesion Space', detail: 'Public entry / market + civic events', height: 0.66, footprint: 1.6 },
  { id: 'l2', code: 'L2', label: 'WEL Station XR + Spatial Hub', detail: 'XR + spatial media / training deck', height: 0.6, footprint: 1.5 },
  { id: 'l3', code: 'L3', label: 'Innovation R&D + Co-Labs', detail: 'R&D + co-labs / workforce incubator', height: 0.6, footprint: 1.5 },
  { id: 'l4', code: 'L4', label: 'Innovation Residency + SML.PLNT', detail: 'Roof + residency / regenerative lab', height: 0.6, footprint: 1.3 },
];

/** The very top, final level of the architecture — the SML.PLNT geodesic
 * dome. Not a floor slab (so not part of BUILDING_LEVELS), but a full
 * stacking beat of its own: the last thing to assemble, with its own
 * camera stop and its own row at the top of the level overlay. */
export const GEODOME = {
  id: 'dome',
  code: 'GD',
  label: 'SML.PLNT AgTech Dome + Co-Living Pods',
  detail: 'Geodesic AgTech canopy / co-living residency pods',
};
/** Pseudo-index for the dome in the proof stop sequence — one past the
 * last BUILDING_LEVELS entry. */
export const DOME_STOP_INDEX = BUILDING_LEVELS.length;

export const BUILDING_STATS = [
  { amount: '46,400 SF', label: 'Total Gross' },
  { amount: '0.39 AC', label: 'Site' },
  { amount: '10,576 SF', label: 'LC Parcel' },
  { amount: '6,420 SF', label: 'TF-3 Parcel' },
  { amount: '< 50 FT', label: 'Height' },
];

/** World-space anchor for the building — off-center from the CO-mark at
 * the origin so the two focal elements don't collide. Base sits just at
 * the waterline so the basement slabs read on grade during the close-up
 * climb rather than sunk beneath the water plane. */
export const BUILDING_ORIGIN: [number, number, number] = [5.4, 0.02, -2.4];

/** Cumulative vertical center of each level, bottom (B2) to top (L4). */
export function levelCenters(): number[] {
  let y = BUILDING_ORIGIN[1];
  const centers: number[] = [];
  for (const lvl of BUILDING_LEVELS) {
    centers.push(y + lvl.height / 2);
    y += lvl.height;
  }
  return centers;
}

export function totalHeight(): number {
  return BUILDING_LEVELS.reduce((sum, l) => sum + l.height, 0);
}

/** Progress span the fly-through's six per-level perspectives occupy —
 * shared by perspectives.ts (camera waypoints) and BuildingStack (active
 * level highlight + assembly reveal) so both stay in sync from one source
 * of truth. Sits inside the intro's 0–0.35 journey range, right after the
 * nine sigil stops and before the pulled-back full-building beauty shot. */
export const PROOF_PROGRESS_START = 0.26;
export const PROOF_PROGRESS_STEP = 0.01;
/** Pulled-back "full assembled building + dome" beauty shot, just past the
 * last per-level stop. */
export const PROOF_FULL_PROGRESS = 0.33;

/** Which proof stop is "active" for a given global progress value, or
 * null outside the proof fly-through's span. The camera climbs bottom-up
 * (B2 first), so stop i in [0, BUILDING_LEVELS.length) corresponds
 * directly to BUILDING_LEVELS[i]; DOME_STOP_INDEX is the geodome — the
 * final level of the architecture, one beat past L4. */
export function activeLevelIndexForProgress(progress: number): number | null {
  const start = PROOF_PROGRESS_START;
  const end = start + DOME_STOP_INDEX * PROOF_PROGRESS_STEP;
  const pad = PROOF_PROGRESS_STEP / 2;
  if (progress < start - pad || progress > end + pad) return null;
  const index = Math.round((progress - start) / PROOF_PROGRESS_STEP);
  return Math.max(0, Math.min(DOME_STOP_INDEX, index));
}

/** 0..1 assembly-reveal fraction for BUILDING_LEVELS[indexBottomUp]. Slabs
 * rise into place bottom-up (B2 foundation first, L4 + dome last), each
 * one leading its camera stop slightly so it's ~90% risen when the climb
 * arrives at its height and finishes just after — the camera rides the
 * assembly upward and the geodome crowns the stack right before the
 * pulled-back beauty shot. */
export function revealForLevel(indexBottomUp: number, progress: number): number {
  const start = PROOF_PROGRESS_START + (indexBottomUp - 0.7) * PROOF_PROGRESS_STEP;
  const span = PROOF_PROGRESS_STEP * 0.8;
  const t = (progress - start) / span;
  return Math.max(0, Math.min(1, t));
}
