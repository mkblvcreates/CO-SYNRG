/**
 * COHESION SYNERGY v0.16 — PerfPanel
 *
 * Lightweight dev-only frame-time readout. Always on in development,
 * hidden in production. Pulls qualityMode + waterQuality from Zustand.
 * No external deps.
 */
'use client';
import { useEffect, useRef, useState } from 'react';
import { useWorld } from '@/lib/v16/store';

export function PerfPanel() {
  const [fps, setFps] = useState(0);
  const [ft, setFt] = useState(0);
  const last = useRef(performance.now());
  const acc = useRef(0);
  const frames = useRef(0);
  const quality = useWorld((s) => s.qualityMode);
  const water = useWorld((s) => s.waterQuality);
  const phase = useWorld((s) => s.phase);
  const progress = useWorld((s) => s.progress);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    let raf = 0;
    const tick = () => {
      const now = performance.now();
      const dt = now - last.current;
      last.current = now;
      acc.current += dt;
      frames.current += 1;
      if (acc.current >= 500) {
        setFps(Math.round((frames.current * 1000) / acc.current));
        setFt(Math.round((acc.current / frames.current) * 10) / 10);
        acc.current = 0;
        frames.current = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (process.env.NODE_ENV === 'production') return null;
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 8,
        right: 8,
        zIndex: 9999,
        background: 'rgba(0,0,0,0.55)',
        color: '#d8e7e3',
        font: '11px/1.3 ui-monospace,Menlo,monospace',
        padding: '6px 8px',
        borderRadius: 4,
        pointerEvents: 'none',
        letterSpacing: 0.3,
      }}
    >
      <div>{fps} fps · {ft} ms</div>
      <div>q:{quality} · w:{water}</div>
      <div>phase:{phase} · p:{progress.toFixed(2)}</div>
    </div>
  );
}
