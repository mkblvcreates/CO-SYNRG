/**
 * COHESION SYNERGY v0.16 — Scene Perspectives
 *
 * scenePerspectives[] config: each entry is a camera state keyed to a
 * scroll segment. GSAP master timeline interpolates between them.
 * Each WorldCard binds to an anchor by id.
 */
import type { SceneAnchor } from './store';

export interface Perspective extends SceneAnchor {
  /** scroll progress (0..1) at which this perspective is reached */
  progress: number;
  /** human-readable label for HUD */
  label: string;
  /** zone classification for ambient grading */
  zone: 'arrival' | 'spine' | 'cohesion' | 'hub' | 'campus' | 'onramp';
}

export const scenePerspectives: Perspective[] = [
  {
    id: 'arrival',
    progress: 0.0,
    position: [0, 2.4, 8.0],
    lookAt: [0, 0.8, 0],
    fov: 42,
    label: 'Arrival',
    zone: 'arrival',
  },
  {
    id: 'orbit',
    progress: 0.12,
    position: [3.6, 1.8, 6.2],
    lookAt: [0, 0.4, 0],
    fov: 38,
    label: 'Orbital Field',
    zone: 'arrival',
  },
  {
    id: 'spine',
    progress: 0.28,
    position: [0, 1.2, 4.0],
    lookAt: [0, 0.6, -3.0],
    fov: 46,
    label: 'Operating Spine',
    zone: 'spine',
  },
  {
    id: 'cohesion',
    progress: 0.46,
    position: [-2.2, 1.0, 3.6],
    lookAt: [0, 0.5, 0],
    fov: 44,
    label: 'One Cohesion',
    zone: 'cohesion',
  },
  {
    id: 'hub',
    progress: 0.64,
    position: [0, 1.6, 5.4],
    lookAt: [0, 1.0, -1.0],
    fov: 40,
    label: 'Hub',
    zone: 'hub',
  },
  {
    id: 'campus',
    progress: 0.82,
    position: [4.0, 2.2, 6.0],
    lookAt: [0, 1.0, -2.0],
    fov: 44,
    label: 'Campus',
    zone: 'campus',
  },
  {
    id: 'onramp',
    progress: 1.0,
    position: [0, 2.0, 5.0],
    lookAt: [0, 1.0, 0],
    fov: 42,
    label: 'On-Ramps',
    zone: 'onramp',
  },
];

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
