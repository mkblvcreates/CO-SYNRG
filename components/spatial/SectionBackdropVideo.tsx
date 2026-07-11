'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * SectionBackdropVideo — softly fades an ambient b-roll video into the
 * page background while the target section is in view. Sits BEHIND the
 * 3D canvas's pages (z = 2) and IN FRONT of the page <body>, so cards
 * over it still read while the b-roll adds atmosphere.
 *
 * Anchors to a section id via IntersectionObserver. NO autoplay sound,
 * no localStorage, no persistent state.
 */

interface Props {
  targetHash: string;
  src: string;
  /** Peak opacity when section is fully in view (0..1) */
  peakOpacity?: number;
}

export function SectionBackdropVideo({ targetHash, src, peakOpacity = 0.35 }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const target = document.getElementById(targetHash);
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setVisible(entry.isIntersecting && entry.intersectionRatio > 0.2);
        }
      },
      { threshold: [0, 0.2, 0.5, 0.8] },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetHash]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visible) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [visible]);

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2,
        pointerEvents: 'none',
        opacity: visible ? peakOpacity : 0,
        transition: 'opacity 1.1s ease',
        overflow: 'hidden',
      }}
    >
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          minWidth: '100%',
          minHeight: '100%',
          width: 'auto',
          height: 'auto',
          transform: 'translate(-50%, -50%) scale(1.08)',
          filter: 'saturate(0.85) contrast(1.05) brightness(0.9)',
          mixBlendMode: 'screen',
        }}
      />
      {/* radial vignette so the b-roll feathers into the underwater scene */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 35%, rgba(11,13,16,0.92) 95%)',
        }}
      />
    </div>
  );
}
