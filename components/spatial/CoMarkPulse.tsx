'use client';

import React, { useEffect, useRef } from 'react';

/**
 * CoMarkPulse — small SVG render of the C and O glyphs that separate
 * and re-fuse on a slow loop (~3.6s). Subtle, sits in 3D space as a
 * breathing connect/disconnect beat — replaces the second EMERGE
 * TOGETHER text moment in the hero stack.
 *
 * Pure CSS keyframes so it stays light. No GSAP dependency required
 * for this beat.
 */

interface Props {
  size?: number;
  className?: string;
}

export function CoMarkPulse({ size = 92, className }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  // Pause animation when offscreen for perf hygiene
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const c = node.querySelector<HTMLElement>('[data-c-glyph]');
        const o = node.querySelector<HTMLElement>('[data-o-glyph]');
        if (!c || !o) return;
        const state = e.isIntersecting ? 'running' : 'paused';
        c.style.animationPlayState = state;
        o.style.animationPlayState = state;
      });
    }, { threshold: 0.1 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      aria-hidden
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        position: 'relative',
        margin: '0.5rem auto',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <radialGradient id="comark-quicksilver" cx="40%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#F4F8FF" stopOpacity="0.98" />
            <stop offset="55%" stopColor="#C9D6EC" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#7E94B8" stopOpacity="0.6" />
          </radialGradient>
          <filter id="comark-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="0.45" />
          </filter>
        </defs>
        {/* C glyph — drifts left then rejoins */}
        <g data-c-glyph style={{ transformOrigin: '50% 50%', animation: 'comarkC 3600ms cubic-bezier(0.42, 0, 0.4, 1) infinite' }}>
          <path
            d="M 55 22 A 28 28 0 1 0 55 78"
            stroke="url(#comark-quicksilver)"
            strokeWidth="6.5"
            strokeLinecap="round"
            fill="none"
            filter="url(#comark-soft)"
          />
        </g>
        {/* O glyph — drifts right then rejoins */}
        <g data-o-glyph style={{ transformOrigin: '50% 50%', animation: 'comarkO 3600ms cubic-bezier(0.42, 0, 0.4, 1) infinite' }}>
          <circle
            cx="50"
            cy="50"
            r="28"
            stroke="url(#comark-quicksilver)"
            strokeWidth="6.5"
            fill="none"
            filter="url(#comark-soft)"
          />
        </g>
      </svg>
      <style jsx>{`
        @keyframes comarkC {
          0%, 100% { transform: translateX(0); opacity: 1; }
          45% { transform: translateX(-9px); opacity: 0.82; }
          55% { transform: translateX(-9px); opacity: 0.82; }
        }
        @keyframes comarkO {
          0%, 100% { transform: translateX(0); opacity: 1; }
          45% { transform: translateX(9px); opacity: 0.82; }
          55% { transform: translateX(9px); opacity: 0.82; }
        }
      `}</style>
    </div>
  );
}
