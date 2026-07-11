'use client';

import { useEffect, useState } from 'react';

/**
 * PlungeTransition — slower cinematic descent + iris compression.
 *
 * Timeline (~3.2s total):
 *   0.00 – 0.70s   IRIS COMPRESSION
 *                  Violet sanctuary collapses inward to a luminous point.
 *                  Vignette sweeps in from the edges. Bright center brightens.
 *   0.70 – 1.40s   SURFACE FLASH (held beat)
 *                  Iris hits maximum brightness. Brief 0.7s held flash —
 *                  the "breaking through the surface" moment. This is the
 *                  cinematic pause that lets the transition LAND.
 *   1.40 – 2.50s   DIVE
 *                  Vertical streak of water-light passes top→bottom past the
 *                  lens. The camera plunges DOWN through it. Motion blur.
 *   2.50 – 3.20s   SETTLE
 *                  Oceanic haze recedes outward, revealing the submerged
 *                  world. Soft blue ambient drift fades to transparent.
 *
 * No storage. Phase state in-memory only.
 */

type Phase = 'iris' | 'flash' | 'dive' | 'settle' | 'done';

export function PlungeTransition() {
  const [phase, setPhase] = useState<Phase>('iris');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('flash'), 700);
    const t2 = setTimeout(() => setPhase('dive'), 1400);
    const t3 = setTimeout(() => setPhase('settle'), 2500);
    const t4 = setTimeout(() => setPhase('done'), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  if (phase === 'done') return null;

  // Per-phase backgrounds for layer 1 (iris)
  const iris1Bg =
    phase === 'iris'
      ? // Sanctuary violet, edges dark, center compressing bright
        'radial-gradient(circle at 50% 50%, rgba(207,200,255,1) 0%, rgba(90,108,255,0.95) 12%, rgba(30,40,120,0.85) 28%, rgba(8,12,32,1) 70%)'
      : phase === 'flash'
      ? // Maximum surface flash — bright white-blue, edges deep violet→black
        'radial-gradient(circle at 50% 42%, rgba(255,255,255,1) 0%, rgba(220,235,255,0.98) 6%, rgba(140,180,255,0.85) 16%, rgba(40,55,140,0.75) 38%, rgba(4,8,22,1) 80%)'
      : // Dive/settle — iris compressed to a small high point above
        'radial-gradient(circle at 50% 22%, rgba(255,255,255,0.95) 0%, rgba(170,210,255,0.6) 4%, rgba(8,12,32,0) 14%, rgba(2,10,18,0) 100%)';

  return (
    <>
      {/* Layer 1 — IRIS + SURFACE FLASH */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 60,
          pointerEvents: 'none',
          background: iris1Bg,
          opacity: phase === 'settle' ? 0 : phase === 'dive' ? 0.85 : 1,
          transition:
            phase === 'flash'
              ? 'background 0.5s cubic-bezier(0.3,0,0.2,1)'
              : phase === 'dive'
              ? 'background 0.9s cubic-bezier(0.7,0,0.2,1), opacity 0.8s ease'
              : 'opacity 0.55s ease',
        }}
      />

      {/* Layer 2 — VERTICAL DIVE STREAK (water-light passing top→bottom) */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 61,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(207,232,255,0) 0%, rgba(207,232,255,0.45) 14%, rgba(159,216,238,0.92) 30%, rgba(127,200,232,0.78) 48%, rgba(50,140,180,0.45) 68%, rgba(10,90,120,0.18) 84%, rgba(2,20,30,0) 100%)',
          transform:
            phase === 'iris' || phase === 'flash'
              ? 'translateY(-100%)'
              : phase === 'dive'
              ? 'translateY(15%)'
              : 'translateY(105%)',
          opacity:
            phase === 'dive' ? 0.95 : phase === 'settle' ? 0.4 : 0,
          transition:
            phase === 'dive'
              ? 'transform 1.15s cubic-bezier(0.6,0,0.25,1), opacity 0.5s ease'
              : 'transform 0.75s ease-out, opacity 0.6s ease',
          filter: 'blur(2.5px)',
        }}
      />

      {/* Layer 3 — OCEANIC SETTLE HAZE (radial fade revealing the world) */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 59,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 55%, rgba(26,106,136,0) 0%, rgba(10,90,120,0.32) 50%, rgba(3,30,46,0.7) 100%)',
          opacity:
            phase === 'settle' ? 0.55 : phase === 'dive' ? 0.88 : 0,
          transition: 'opacity 0.7s ease',
        }}
      />

      {/* Layer 4 — SUBTLE GRAIN during flash (sells the surface break) */}
      {phase === 'flash' && (
        <div
          aria-hidden
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 62,
            pointerEvents: 'none',
            background:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.08 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
            mixBlendMode: 'screen',
            opacity: 0.5,
          }}
        />
      )}
    </>
  );
}
