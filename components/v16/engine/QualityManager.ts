/**
 * COHESION SYNERGY v0.16 — QualityManager
 *
 * Samples frame time on a rolling window. Downgrades waterQuality if
 * the 3-second rolling average exceeds the budget. Plain vanilla state
 * holder consumed by the engine; writes back to the Zustand world store.
 */
import { useWorld } from '@/lib/v16/store';

export class QualityManager {
  private samples: number[] = [];
  private lastSwitch = 0;
  private windowMs = 3000;
  private budgetMs = 22; // ~45fps floor before downgrade
  private upgradeBudgetMs = 14;

  /** Call once per frame with frame time in ms. */
  sample(now: number, dtMs: number) {
    this.samples.push(dtMs);
    if (this.samples.length > 240) this.samples.shift();
    if (now - this.lastSwitch < this.windowMs) return;
    if (this.samples.length < 60) return;
    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    const store = useWorld.getState();
    if (avg > this.budgetMs && store.qualityMode !== 'low') {
      store.setQuality(store.qualityMode === 'high' ? 'medium' : 'low');
      this.lastSwitch = now;
      this.samples.length = 0;
    } else if (avg < this.upgradeBudgetMs && store.qualityMode === 'low') {
      store.setQuality('medium');
      this.lastSwitch = now;
      this.samples.length = 0;
    }
  }

  reset() {
    this.samples = [];
    this.lastSwitch = 0;
  }
}
