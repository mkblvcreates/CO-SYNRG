/**
 * Module-scoped handle to the flat-route Lenis instance (created in
 * LenisProvider). Native `element.scrollIntoView()` / `window.scrollTo()`
 * don't move the page once Lenis owns the scroll — Lenis renders its own
 * transformed scroll position independent of those calls — so any
 * scroll-to-section interaction (nav clicks, "back to top") must go
 * through `lenis.scrollTo()` instead.
 */
import type Lenis from 'lenis';

let instance: Lenis | null = null;

export function setLenisInstance(l: Lenis | null) {
  instance = l;
}

export function scrollToTarget(target: HTMLElement | number, offset = 0) {
  if (instance) {
    instance.scrollTo(target, { offset, duration: 1.1 });
    return;
  }
  // Fallback if Lenis hasn't mounted yet (e.g. /world context)
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
