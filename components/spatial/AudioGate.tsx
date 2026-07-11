'use client';

import { useEffect, useRef, useState } from 'react';
import { emit } from '@/lib/spatial-bus';

/**
 * AudioGate — entrance ceremony shown on first page load.
 *
 * Two buttons: ENTER WITH AUDIO / ENTER WITHOUT AUDIO. Treats arrival as
 * ritual rather than navigation. Once dismissed, never re-shows in the
 * current page lifetime (module-scoped flag; no storage APIs to respect
 * the sandbox constraints).
 *
 * Visual intent: thin-line wireframe brand mark behind, near-black surface,
 * generous tracking on small all-caps copy. Mirrors the cinematic-entry
 * pattern used by premium 3D web experiences.
 */

// Module-scoped flag — survives re-mounts during one page lifetime.
// Reset on full page reload, which is the intended behavior.
let gateDismissed = false;

interface Props {
  /** Override the headline. Defaults to the COHESION SYNERGY mark + tagline. */
  headline?: string;
}

export function AudioGate({ headline }: Props) {
  const [visible, setVisible] = useState(!gateDismissed);
  const dismissed = useRef(false);

  // Lock scroll while the gate is up
  useEffect(() => {
    if (!visible) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [visible]);

  const dismiss = (withAudio: boolean) => {
    if (dismissed.current) return;
    dismissed.current = true;
    gateDismissed = true;
    emit('synerg:audio-toggle', { enabled: withAudio });
    // Fade out, then unmount
    setTimeout(() => setVisible(false), 480);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Entrance — audio choice"
      data-audio-gate
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'radial-gradient(85% 70% at 50% 50%, #FFFFFF 0%, #F5F4F8 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: dismissed.current ? 0 : 1,
        transition: 'opacity 460ms cubic-bezier(0.4, 0, 0.2, 1)',
        pointerEvents: dismissed.current ? 'none' : 'auto',
      }}
    >
      {/* Wireframe brand mark — thin 1px outline of the CO mark */}
      <svg
        width={108}
        height={108}
        viewBox="0 0 108 108"
        aria-hidden
        style={{ opacity: 0.42, marginBottom: '3rem' }}
      >
        <circle cx="54" cy="54" r="34" fill="none" stroke="#1E1E1E" strokeWidth="0.8" />
        <path
          d="M 54 28 A 26 26 0 1 1 30 70"
          fill="none"
          stroke="#1E1E1E"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        <line x1="30" y1="70" x2="78" y2="78" stroke="#0333FF" strokeWidth="0.8" />
      </svg>

      <div
        style={{
          fontSize: 11,
          letterSpacing: '0.36em',
          textTransform: 'uppercase',
          fontWeight: 700,
          color: '#1E1E1E',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          opacity: 0.72,
          marginBottom: '0.8rem',
        }}
      >
        COHESION SYNERGY
      </div>
      <div
        style={{
          fontSize: 'clamp(20px, 2.4vw, 28px)',
          fontWeight: 600,
          letterSpacing: '0.04em',
          textAlign: 'center',
          fontFamily: "'Archivo', 'Archivo Black', system-ui, sans-serif",
          color: '#1E1E1E',
          maxWidth: 620,
          padding: '0 1.5rem',
          marginBottom: '2.4rem',
          lineHeight: 1.35,
        }}
      >
        {headline ?? 'EMERGE TOGETHER · WELLNESS + CIVIC COHESION'}
      </div>
      <p
        style={{
          fontSize: 10.5,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          color: 'rgba(30,30,30,0.55)',
          margin: '0 1.5rem 2.6rem',
          textAlign: 'center',
          maxWidth: 520,
          lineHeight: 1.6,
        }}
      >
        This experience includes ambient sound. <br />
        For the intended atmosphere, enable audio.
      </p>
      <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: 'center', padding: '0 1rem' }}>
        <GateButton variant="primary" onClick={() => dismiss(true)}>
          Enter with Audio
        </GateButton>
        <GateButton variant="ghost" onClick={() => dismiss(false)}>
          Enter without Audio
        </GateButton>
      </div>
    </div>
  );
}

function GateButton({
  children,
  onClick,
  variant,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant: 'primary' | 'ghost';
}) {
  const primary = variant === 'primary';
  return (
    <button
      type="button"
      onClick={onClick}
      data-gate-cta={variant}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0.95rem 1.7rem',
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.28em',
        textTransform: 'uppercase',
        fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
        background: primary ? '#0333FF' : 'transparent',
        color: primary ? '#FFFFFF' : '#1E1E1E',
        border: primary
          ? '1px solid rgba(3, 51, 255, 0.4)'
          : '1px solid rgba(43, 43, 43, 0.28)',
        cursor: 'pointer',
        transition: 'transform 220ms ease, background 220ms ease, border-color 220ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-1px)';
        if (!primary) e.currentTarget.style.borderColor = 'rgba(43, 43, 43, 0.55)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        if (!primary) e.currentTarget.style.borderColor = 'rgba(43, 43, 43, 0.28)';
      }}
    >
      {children}
    </button>
  );
}
