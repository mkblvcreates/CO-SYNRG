'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * HoloCoMarkStone — floating interactive stone in the corner of the viewport.
 *
 * Pure HTML/SVG overlay (no canvas). Pointer/touch reactive: stone tilts
 * toward the cursor with spring physics damping. Positioned top-left on
 * desktop, top-center inline on mobile.
 *
 * Click → opens nav drawer (mock for now — wires into Header nav).
 */

const SPRING_DAMPING = 0.78;
const SPRING_STIFFNESS = 0.10;

export function HoloCoMarkStone() {
  const stoneRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, targetX: 0, targetY: 0 });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let raf = 0;

    const onPointer = (e: PointerEvent | TouchEvent) => {
      let cx: number, cy: number;
      if ('touches' in e && e.touches.length > 0) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
      } else if ('clientX' in e) {
        cx = e.clientX;
        cy = e.clientY;
      } else {
        return;
      }
      if (!stoneRef.current) return;
      const rect = stoneRef.current.getBoundingClientRect();
      const stoneCx = rect.left + rect.width / 2;
      const stoneCy = rect.top + rect.height / 2;
      // Normalize cursor delta against viewport scale
      const dx = (cx - stoneCx) / window.innerWidth;
      const dy = (cy - stoneCy) / window.innerHeight;
      // Tilt amount — max ±18° on Y, ±12° on X
      rotRef.current.targetY = Math.max(-18, Math.min(18, dx * 36));
      rotRef.current.targetX = Math.max(-12, Math.min(12, -dy * 24));
    };

    const tick = () => {
      const r = rotRef.current;
      // Spring physics: each axis is a damped oscillator
      const fx = (r.targetX - r.x) * SPRING_STIFFNESS;
      const fy = (r.targetY - r.y) * SPRING_STIFFNESS;
      r.vx = (r.vx + fx) * SPRING_DAMPING;
      r.vy = (r.vy + fy) * SPRING_DAMPING;
      r.x += r.vx;
      r.y += r.vy;
      if (stoneRef.current) {
        stoneRef.current.style.transform = `perspective(420px) rotateX(${r.x}deg) rotateY(${r.y}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onPointer, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onPointer);
      cancelAnimationFrame(raf);
    };
  }, []);

  const size = isMobile ? 56 : 72;

  return (
    <div
      style={{
        position: 'fixed',
        top: isMobile ? 14 : 22,
        right: isMobile ? 18 : 22,
        // Mobile lives in corner same as desktop (header on left)
        zIndex: 60,
        pointerEvents: 'auto',
        perspective: 600,
      }}
      aria-label="COHESION Mark"
    >
      <div
        ref={stoneRef}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at 30% 30%, rgba(150,200,255,0.45) 0%, rgba(20,60,90,0.6) 55%, rgba(2,20,30,0.85) 100%)',
          border: '1px solid rgba(180,210,255,0.28)',
          boxShadow:
            'inset 0 1px 8px rgba(220,238,255,0.18), 0 8px 32px rgba(0,18,32,0.6), 0 0 24px rgba(94,196,255,0.18)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'box-shadow 200ms ease',
          willChange: 'transform',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow =
            'inset 0 1px 12px rgba(220,238,255,0.28), 0 10px 38px rgba(0,18,32,0.7), 0 0 36px rgba(94,196,255,0.32)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow =
            'inset 0 1px 8px rgba(220,238,255,0.18), 0 8px 32px rgba(0,18,32,0.6), 0 0 24px rgba(94,196,255,0.18)';
        }}
      >
        {/* Embossed CO mark */}
        <svg
          width={size * 0.62}
          height={size * 0.62}
          viewBox="0 0 64 64"
          aria-hidden
          style={{
            filter: 'drop-shadow(0 1px 2px rgba(0,30,50,0.6))',
          }}
        >
          <defs>
            <linearGradient id="comark-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E7F6FF" />
              <stop offset="60%" stopColor="#9FE4FF" />
              <stop offset="100%" stopColor="#5EC4FF" />
            </linearGradient>
          </defs>
          {/* C */}
          <path
            d="M 22 18 A 14 14 0 1 0 22 46"
            fill="none"
            stroke="url(#comark-grad)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* O */}
          <circle
            cx="44"
            cy="32"
            r="11"
            fill="none"
            stroke="url(#comark-grad)"
            strokeWidth="3.5"
          />
        </svg>
      </div>
    </div>
  );
}
