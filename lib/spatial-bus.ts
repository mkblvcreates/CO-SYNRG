/**
 * spatial-bus — a tiny window-scoped event bus for cross-component spatial
 * interactions that can't easily be prop-drilled through the dynamic 3D
 * boundary (the canvas is loaded via next/dynamic with ssr:false).
 *
 * Currently used for:
 *  - `synerg:fracture-burst`   — fire a one-shot CO-mark click reaction
 *  - `synerg:audio-toggle`     — enable/disable ambient bed
 *  - `synerg:hud-tick`         — broadcast scroll progress for HUD timecode
 *
 * SSR-safe: every accessor short-circuits when `window` is undefined.
 */

export type SpatialEventMap = {
  'synerg:fracture-burst': { strength?: number; durationMs?: number };
  'synerg:audio-toggle': { enabled: boolean };
  'synerg:hud-tick': { progress: number; scrollY: number };
  /** v0.11 — fired when the SanctuaryDescent overlay is dismissed.
      The UnderwaterScene listens and tweens descentProgress 0→1 over 2.4s. */
  'synerg:descent-complete': { withAudio: boolean };
};

export function emit<K extends keyof SpatialEventMap>(
  type: K,
  detail: SpatialEventMap[K],
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(type, { detail }));
}

export function on<K extends keyof SpatialEventMap>(
  type: K,
  handler: (detail: SpatialEventMap[K]) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const wrapped = (e: Event) => {
    const ce = e as CustomEvent<SpatialEventMap[K]>;
    handler(ce.detail);
  };
  window.addEventListener(type, wrapped as EventListener);
  return () => window.removeEventListener(type, wrapped as EventListener);
}
