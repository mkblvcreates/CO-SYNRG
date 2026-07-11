/**
 * Device-capability probes shared by every mount of the water engine
 * (WorldCanvasV17 on /world, WaterBackdrop on / and /standard).
 *
 * This is the actual fix for the v0.19c mobile freeze: `sim_256` (4
 * half-float 256x256 render targets, propagate + normal pass every frame
 * from frame one) combined with an unconditional splat field is a plausible
 * synchronous stall on a low-power GPU — QualityManager only reacts after
 * 3s/60 samples, too late for an initial-mount spike. Pick a safe starting
 * point from device capability instead of hardcoding a high default.
 */
import type { WaterQualityKey } from '@/components/v16/engine/WaterSystem';

export function probeInitialWaterQuality(): WaterQualityKey {
  if (typeof window === 'undefined') return 'sim_128';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return 'flat';
  const fine = window.matchMedia('(pointer: fine)').matches;
  const wide = window.innerWidth >= 1024;
  return fine && wide ? 'sim_256' : 'sim_128';
}

export function probeEnableSplats(): boolean {
  if (typeof window === 'undefined') return false;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const wide = window.innerWidth >= 1024;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return fine && wide && !reduced;
}
