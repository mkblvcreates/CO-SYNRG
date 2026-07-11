'use client';

import { useEffect, useState } from 'react';

/**
 * AnnouncementBar — thin 32px top bar with Phase 0 enrollment copy.
 * Dismissable via local React state only. No localStorage / sessionStorage.
 */
export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (dismissed) return null;

  const message = isMobile
    ? 'Phase 0 enrollment open · WEL Station pilots · 2026 markets'
    : 'COHESION SYNERGY partner enrollment is opening for Phase 0 advisory, civic resource mapping, WEL Station pilots, investor readiness, and deployable 2026 market coordination.';

  return (
    <div
      role="banner"
      aria-label="Site announcement"
      style={{
        height: 32,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        background: 'rgba(3, 51, 255, 0.08)',
        backdropFilter: 'blur(12px) saturate(180%)',
        WebkitBackdropFilter: 'blur(12px) saturate(180%)',
        borderBottom: '1px solid rgba(3, 51, 255, 0.18)',
        boxShadow: '0 0 18px rgba(3, 51, 255, 0.12)',
        zIndex: 900,
        flexShrink: 0,
      }}
    >
      <p
        style={{
          fontSize: 12,
          fontWeight: 500,
          letterSpacing: '0.025em',
          color: 'rgba(255, 255, 255, 0.92)',
          textAlign: 'center',
          margin: 0,
          padding: '0 40px',
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '100%',
          fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
        }}
      >
        {message}
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        style={{
          position: 'absolute',
          right: 12,
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'rgba(255,255,255,0.65)',
          fontSize: 16,
          lineHeight: 1,
          padding: '2px 4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ×
      </button>
    </div>
  );
}
