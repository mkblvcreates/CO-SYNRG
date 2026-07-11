'use client';

import { useEffect, useState } from 'react';

/**
 * SpatialHUD — fixed dashed-circle reticle + right-rail timecode/depth gauge.
 *
 * Two persistent UI overlays that signal "this is a spatial experience, not
 * a website":
 *
 *   1. Centered dashed-circle reticle — tracks user attention, gives the
 *      world a "this is a viewport into something" feel without imposing
 *      flight-controls on the cursor.
 *   2. Right-rail scroll-depth ruler — vertical tick marks with a live
 *      MM:SS-style timecode that increments as the user descends through
 *      the 18 sections. The timecode is computed from scroll progress
 *      (0..1) mapped to a synthetic running time (0:00 \u2192 18:00).
 *
 * Pointer events are disabled \u2014 the HUD never blocks the canvas underneath
 * or the section cards above it.
 */

const TOTAL_SECTIONS = 18;

export function SpatialHUD() {
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(true);

  // Track scroll progress
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tick = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(p);
    };
    tick();
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    return () => {
      window.removeEventListener('scroll', tick);
      window.removeEventListener('resize', tick);
    };
  }, []);

  // Reveal HUD ~600ms after first paint (so it doesn't fight the audio gate)
  useEffect(() => {
    const t = setTimeout(() => setHidden(false), 600);
    return () => clearTimeout(t);
  }, []);

  // Synthetic timecode: 0:00 \u2192 18:00 across full scroll
  const totalSeconds = Math.floor(progress * TOTAL_SECTIONS * 60);
  const mm = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const ss = (totalSeconds % 60).toString().padStart(2, '0');

  // Section index 1..18 based on progress
  const sectionIndex = Math.min(TOTAL_SECTIONS, Math.max(1, Math.floor(progress * TOTAL_SECTIONS) + 1));

  const baseStyle = {
    transition: 'opacity 600ms cubic-bezier(0.4, 0, 0.2, 1)',
    opacity: hidden ? 0 : 1,
    pointerEvents: 'none' as const,
  };

  return (
    <>
      {/* Centered dashed reticle \u2014 spatial-OS targeting overlay */}
      <div
        aria-hidden
        data-hud-reticle
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: 240,
          height: 240,
          transform: 'translate(-50%, -50%)',
          zIndex: 10000,
          ...baseStyle,
        }}
      >
        <svg width="240" height="240" viewBox="0 0 240 240">
          <circle
            cx="120"
            cy="120"
            r="106"
            fill="none"
            stroke="rgba(232, 236, 244, 0.18)"
            strokeWidth="0.8"
            strokeDasharray="3 6"
          />
          {/* Tiny crosshair ticks at cardinal points */}
          <line x1="120" y1="6" x2="120" y2="14" stroke="rgba(232, 236, 244, 0.32)" strokeWidth="0.8" />
          <line x1="120" y1="226" x2="120" y2="234" stroke="rgba(232, 236, 244, 0.32)" strokeWidth="0.8" />
          <line x1="6" y1="120" x2="14" y2="120" stroke="rgba(232, 236, 244, 0.32)" strokeWidth="0.8" />
          <line x1="226" y1="120" x2="234" y2="120" stroke="rgba(232, 236, 244, 0.32)" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Right-rail timecode + scroll-depth ruler */}
      <div
        aria-hidden
        data-hud-timecode
        style={{
          position: 'fixed',
          top: '50%',
          right: '24px',
          transform: 'translateY(-50%)',
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '0.6rem',
          ...baseStyle,
        }}
      >
        {/* Section index */}
        <div
          style={{
            fontSize: 9.5,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: '#9FB0CC',
            opacity: 0.7,
            fontWeight: 700,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
          }}
        >
          {String(sectionIndex).padStart(2, '0')} / {TOTAL_SECTIONS}
        </div>

        {/* Tick ruler \u2014 18 ticks, the active one gets stronger emphasis */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
          {Array.from({ length: TOTAL_SECTIONS }).map((_, i) => {
            const idx = i + 1;
            const isActive = idx === sectionIndex;
            const isPast = idx < sectionIndex;
            const major = idx % 3 === 0; // every 3rd tick is longer
            return (
              <div
                key={i}
                style={{
                  width: isActive ? 22 : major ? 14 : 8,
                  height: 1,
                  background: isActive
                    ? '#E8ECF4'
                    : isPast
                      ? 'rgba(232, 236, 244, 0.5)'
                      : 'rgba(232, 236, 244, 0.18)',
                  transition: 'width 280ms ease, background 280ms ease',
                }}
              />
            );
          })}
        </div>

        {/* Live timecode */}
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.18em',
            color: '#E8ECF4',
            opacity: 0.85,
            fontWeight: 600,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {mm}:{ss}
        </div>
      </div>
    </>
  );
}
