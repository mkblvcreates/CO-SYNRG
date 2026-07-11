'use client';

import { useEffect, useRef } from 'react';

/**
 * ScrollSpine — invisible scroll driver. Renders N tall sections that simply
 * exist to give the page real scroll height. On scroll, writes normalized
 * progress [0..1] to `window.__driftProgress`, which CameraDirector reads
 * every frame.
 *
 * One section per anchor. Each section also exposes an overlay region for
 * HTML copy (passed in via children-array).
 */

const SECTION_HEIGHT_VH = 140; // each anchor band

export function ScrollSpine({ children }: { children: React.ReactNode[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const total = containerRef.current.scrollHeight - window.innerHeight;
      const scrolled = -rect.top;
      const p = total > 0 ? scrolled / total : 0;
      window.__driftProgress = Math.max(0, Math.min(1, p));
    };

    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'relative', zIndex: 2 }}>
      {children.map((child, i) => (
        <section
          key={i}
          style={{
            minHeight: `${SECTION_HEIGHT_VH}vh`,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 24px',
            pointerEvents: 'none',
          }}
        >
          <div style={{ pointerEvents: 'auto', width: '100%', maxWidth: 1100 }}>{child}</div>
        </section>
      ))}
    </div>
  );
}
