'use client';

/**
 * Light-trace bus — module-level signal that lets DOM text components
 * react to the same pulse driving the CO mark's light-tracing shader.
 *
 * The CoMark3D component writes its current uIntensity each frame.
 * Reactive headlines subscribe and read the value in their own RAF loop
 * (no React re-renders — direct style writes for buttery 60fps).
 *
 * NOT persisted. No localStorage/sessionStorage — just an in-memory float.
 */

class LightTraceBus {
  /** Current swell value, typically 0.3..1.2 with brief surges to ~1.5 */
  intensity = 0.65;
  /** Elapsed simulation time (seconds) — for phase-aligned pulse */
  time = 0;

  set(intensity: number, time: number) {
    this.intensity = intensity;
    this.time = time;
  }
}

// Single shared instance across the app
export const lightTrace = new LightTraceBus();
