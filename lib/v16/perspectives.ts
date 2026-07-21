/**
 * COHESION SYNERGY v0.16 — Scene Perspectives
 *
 * scenePerspectives[] config: each entry is a camera state keyed to a
 * progress segment (0..1). bracket()/CameraRig interpolate continuously
 * between adjacent entries — the same machinery serves both the scroll-
 * driven intro journey and click-driven exploration jumps.
 *
 * Progress axis layout (v0.25 — sigil/proof intro journey):
 *   0.00–0.05  landing hold — two statement moments over the opening shot
 *   0.06–0.24  nine sigil stops, one per CARRIERS entry (scroll-driven)
 *   0.26–0.31  six proof-architecture level stops (scroll-driven)
 *   0.32       geodome stop — the architecture's final, topmost level
 *   0.33       full-assembled-building beauty shot
 *   0.35–1.00  existing exploration beats (arrival…onramp), click-driven,
 *              rescaled from the pre-v0.25 0.00–1.00 layout into this
 *              range with their relative spacing preserved unchanged —
 *              only the numbers moved, not the shots themselves.
 */
import type { SceneAnchor } from './store';
import {
  CARRIERS,
  sigilCorridorPosition,
  SIGIL_CORRIDOR_X,
  SIGIL_CORRIDOR_START_Z,
} from '../v17/carriers';
import {
  BUILDING_LEVELS,
  BUILDING_ORIGIN,
  levelCenters,
  totalHeight,
  DOME_STOP_INDEX,
  PROOF_PROGRESS_START,
  PROOF_PROGRESS_STEP,
  PROOF_FULL_PROGRESS,
} from '../v17/buildingLevels';

export interface Perspective extends SceneAnchor {
  /** master progress (0..1) at which this perspective is reached */
  progress: number;
  /** human-readable label for HUD */
  label: string;
  /** zone classification for ambient grading */
  zone: 'sigil' | 'arrival' | 'spine' | 'cohesion' | 'hub' | 'campus' | 'onramp';
}

/** The corridor act starts here — everything before it is the landing:
 * two statement moments played over the opening establishing shot. */
export const SIGIL_INTRO_START = 0.06;
export const SIGIL_INTRO_STEP = 0.0225;

/** Act 0 — the landing hold. A wide establishing shot down the corridor
 * (the sigil orbs receding into the distance) while the two statement
 * moments play in the DOM overlay. The camera drifts almost imperceptibly
 * toward the first sigil as the statements crossfade. */
const openingPerspective: Perspective = {
  id: 'opening',
  progress: 0,
  position: [SIGIL_CORRIDOR_X, 2.1, SIGIL_CORRIDOR_START_Z + 9],
  lookAt: [SIGIL_CORRIDOR_X, 1.1, SIGIL_CORRIDOR_START_Z - 10],
  fov: 42,
  label: 'Opening',
  zone: 'sigil',
};

/** Nine corridor framings, one per carrier — the camera walks down the
 * corridor's center line, pausing before each sigil orb and turning
 * toward whichever side it stands on, so scrolling reads as a slow
 * procession past a row of glowing sigils (justoperate reference). The
 * orb is framed centered — its copy lives in the DOM overlay, not in
 * scene, so nothing below it needs frame room. */
const sigilPerspectives: Perspective[] = CARRIERS.map((carrier, i) => {
  const [sx, sy, sz] = sigilCorridorPosition(i);
  return {
    id: `sigil-${carrier.id}`,
    progress: SIGIL_INTRO_START + i * SIGIL_INTRO_STEP,
    position: [SIGIL_CORRIDOR_X, sy + 0.1, sz + 4.2],
    lookAt: [sx, sy, sz],
    fov: 36,
    label: carrier.label,
    zone: 'sigil',
  };
});

/** Which sigil (CARRIERS index) is in frame for a given progress, or null
 * outside the corridor act (statements before it, proof after) — drives
 * the DOM cinematic copy reveal. */
export function activeSigilIndexForProgress(progress: number): number | null {
  if (progress < SIGIL_INTRO_START - SIGIL_INTRO_STEP / 2) return null;
  const last = SIGIL_INTRO_START + (CARRIERS.length - 1) * SIGIL_INTRO_STEP;
  if (progress > last + SIGIL_INTRO_STEP / 3) return null;
  const index = Math.round((progress - SIGIL_INTRO_START) / SIGIL_INTRO_STEP);
  return Math.max(0, Math.min(CARRIERS.length - 1, index));
}

/** Six proof-architecture level stops — camera climbs B2 (deep lab) up to
 * L4 (roof) around BUILDING_ORIGIN, riding the assembly: each slab rises
 * into place exactly as the camera reaches its height (revealForLevel
 * shares the same START/STEP), so the climb ends at the geodome crowning
 * the finished stack, right before the pulled-back beauty shot. */
const proofLevelPerspectives: Perspective[] = (() => {
  const centersBottomUp = levelCenters();
  const angle = 0.62;
  const dist = 7.2;
  return BUILDING_LEVELS.map((lvl, i): Perspective => ({
    id: `proof-${lvl.id}`,
    progress: PROOF_PROGRESS_START + i * PROOF_PROGRESS_STEP,
    position: [
      BUILDING_ORIGIN[0] + Math.cos(angle) * dist,
      centersBottomUp[i] + 0.8,
      BUILDING_ORIGIN[2] + Math.sin(angle) * dist,
    ],
    lookAt: [BUILDING_ORIGIN[0], centersBottomUp[i], BUILDING_ORIGIN[2]],
    fov: 38,
    label: `Proof · ${lvl.code}`,
    zone: 'spine',
  }));
})();

/** The geodome beat — the very top, final level of the architecture. Its
 * own stop, one past L4: the camera rises above the roofline to watch the
 * geodesic canopy crown the finished stack. */
const proofDomePerspective: Perspective = (() => {
  const angle = 0.62;
  const dist = 6.5;
  const domeY = BUILDING_ORIGIN[1] + totalHeight();
  return {
    id: 'proof-dome',
    progress: PROOF_PROGRESS_START + DOME_STOP_INDEX * PROOF_PROGRESS_STEP,
    position: [
      BUILDING_ORIGIN[0] + Math.cos(angle) * dist,
      domeY + 1.2,
      BUILDING_ORIGIN[2] + Math.sin(angle) * dist,
    ],
    lookAt: [BUILDING_ORIGIN[0], domeY + 0.35, BUILDING_ORIGIN[2]],
    fov: 36,
    label: 'Proof · AgTech Dome',
    zone: 'spine',
  };
})();

/** Pulled-back beauty shot — the whole structure, dome included, seen
 * complete for the first time right as it finishes assembling. */
const proofFullPerspective: Perspective = (() => {
  const angle = 0.62;
  const dist = 9;
  const midY = BUILDING_ORIGIN[1] + totalHeight() / 2;
  return {
    id: 'proof-full',
    progress: PROOF_FULL_PROGRESS,
    position: [
      BUILDING_ORIGIN[0] + Math.cos(angle) * dist,
      midY + 2.5,
      BUILDING_ORIGIN[2] + Math.sin(angle) * dist,
    ],
    lookAt: [BUILDING_ORIGIN[0], midY, BUILDING_ORIGIN[2]],
    fov: 42,
    label: 'Proof Architecture',
    zone: 'spine',
  };
})();

/** Existing exploration beats — shots unchanged from the pre-v0.25 layout,
 * only rescaled from a 0..1 span into 0.35..1.00 so the new intro journey
 * has room to occupy 0..0.35 ahead of them. Click-nav looks these up by
 * id via perspectiveById(), so renumbering here is fully transparent to
 * SpatialNavV17/WorldCardOverlayV17. */
const EXPLORATION_START = 0.35;
const rescale = (oldProgress: number) =>
  EXPLORATION_START + oldProgress * (1 - EXPLORATION_START);

const explorationPerspectives: Perspective[] = [
  {
    id: 'arrival',
    progress: rescale(0.0),
    position: [0, 2.4, 8.0],
    lookAt: [0, 0.8, 0],
    fov: 42,
    label: 'Arrival',
    zone: 'arrival',
  },
  {
    id: 'orbit',
    progress: rescale(0.12),
    position: [3.6, 1.8, 6.2],
    lookAt: [0, 0.4, 0],
    fov: 38,
    label: 'Orbital Field',
    zone: 'arrival',
  },
  {
    id: 'spine',
    progress: rescale(0.28),
    position: [0, 1.2, 4.0],
    lookAt: [0, 0.6, -3.0],
    fov: 46,
    label: 'Operating Spine',
    zone: 'spine',
  },
  {
    id: 'cohesion',
    progress: rescale(0.46),
    position: [-2.2, 1.0, 3.6],
    lookAt: [0, 0.5, 0],
    fov: 44,
    label: 'One Cohesion',
    zone: 'cohesion',
  },
  {
    id: 'hub',
    progress: rescale(0.64),
    position: [0, 1.6, 5.4],
    lookAt: [0, 1.0, -1.0],
    fov: 40,
    label: 'Hub',
    zone: 'hub',
  },
  {
    id: 'campus',
    progress: rescale(0.82),
    position: [4.0, 2.2, 6.0],
    lookAt: [0, 1.0, -2.0],
    fov: 44,
    label: 'Campus',
    zone: 'campus',
  },
  {
    id: 'onramp',
    progress: rescale(1.0),
    position: [0, 2.0, 5.0],
    lookAt: [0, 1.0, 0],
    fov: 42,
    label: 'On-Ramps',
    zone: 'onramp',
  },
];

export const scenePerspectives: Perspective[] = [
  openingPerspective,
  ...sigilPerspectives,
  ...proofLevelPerspectives,
  proofDomePerspective,
  proofFullPerspective,
  ...explorationPerspectives,
];

/** Progress at which the intro journey hands off to click-driven
 * exploration — ScrollClock stops scrubbing progress once this is
 * reached; SpatialNavV17 doesn't mount until phase flips at this point. */
export const EXPLORATION_PROGRESS = EXPLORATION_START;

export function perspectiveById(id: string): Perspective | undefined {
  return scenePerspectives.find((p) => p.id === id);
}

/** Find the two perspectives bracketing the given progress and the local t. */
export function bracket(progress: number): {
  a: Perspective;
  b: Perspective;
  t: number;
} {
  const sorted = scenePerspectives;
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (progress >= a.progress && progress <= b.progress) {
      const span = b.progress - a.progress;
      const t = span > 0 ? (progress - a.progress) / span : 0;
      return { a, b, t };
    }
  }
  const last = sorted[sorted.length - 1];
  return { a: last, b: last, t: 0 };
}
