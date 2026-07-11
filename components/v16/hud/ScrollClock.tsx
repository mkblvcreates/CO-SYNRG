/**
 * COHESION SYNERGY v0.16 — ScrollClock
 *
 * Master scroll-as-clock. GSAP timeline + ScrollTrigger scrubs the
 * world store's `progress` 0..1. Uses Lenis if available for smoothness.
 *
 * Pins /world while the scroll proxy drives the timeline. Scroll target
 * is the full document height — a tall invisible spacer mounted by /world.
 */
'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import Lenis from 'lenis';
import { useWorld } from '@/lib/v16/store';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function ScrollClock() {
  const phase = useWorld((s) => s.phase);
  const setProgress = useWorld((s) => s.setProgress);
  const setPhase = useWorld((s) => s.setPhase);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (phase !== 'intro' && phase !== 'exploration' && phase !== 'focused_card' && phase !== 'cta')
      return;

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
        setProgress(self.progress);
        const st = useWorld.getState();
        if (st.phase === 'intro' && self.progress > 0.02) setPhase('exploration');
        if (st.phase === 'exploration' && self.progress > 0.98 && !st.activeCard) {
          // user has reached the end naturally — stay in exploration; credits is explicit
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
