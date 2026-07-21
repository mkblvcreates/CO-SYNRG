/**
 * COHESION SYNERGY v0.25 — ScrollClock
 *
 * Drives the intro journey (nine sigils → proof architecture → full-
 * building beauty shot) from real scroll, via GSAP ScrollTrigger + Lenis
 * scrubbing the world store's `progress`. Only active during `phase ===
 * 'intro'` — once the journey reaches EXPLORATION_PROGRESS and phase
 * flips to 'exploration', this effect's cleanup tears the ScrollTrigger
 * down, so scroll stops touching `progress` and SpatialNavV17's clicks
 * become the sole driver again, exactly as they were before this journey
 * existed.
 *
 * `#world-scroll-proxy` (mounted by app/world/page.tsx) only needs to
 * span the intro's own scrollable length — its own 0..1 ScrollTrigger
 * progress is remapped onto the store's [0, EXPLORATION_PROGRESS] range,
 * not the full 0..1 axis.
 */
'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import Lenis from 'lenis';
import { useWorld } from '@/lib/v16/store';
import { EXPLORATION_PROGRESS } from '@/lib/v16/perspectives';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function ScrollClock() {
  const phase = useWorld((s) => s.phase);
  const setProgress = useWorld((s) => s.setProgress);
  const setPhase = useWorld((s) => s.setPhase);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (phase !== 'intro') return;

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      lerp: 0.08,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    lenis.on('scroll', ScrollTrigger.update);

    const st = ScrollTrigger.create({
      trigger: '#world-scroll-proxy',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      onUpdate: (self) => {
        const mapped = self.progress * EXPLORATION_PROGRESS;
        // Scrub easing lags the raw scroll, so the final onUpdate before
        // teardown can land fractionally short — snap to the exploration
        // start on handoff so the camera settles exactly on the arrival
        // beat rather than freezing mid-transition.
        if (mapped >= EXPLORATION_PROGRESS - 0.004) {
          setProgress(EXPLORATION_PROGRESS);
          setPhase('exploration');
        } else {
          setProgress(mapped);
        }
      },
    });

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      st.kill();
    };
  }, [phase, setProgress, setPhase]);

  return null;
}
