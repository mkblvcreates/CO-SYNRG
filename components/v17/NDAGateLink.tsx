'use client';

/**
 * COHESION SYNERGY v0.27 — NDA Gate Link
 *
 * Wraps a deck download in a confidentiality acknowledgment. Renders as
 * whatever trigger element the caller styles (button), and on click shows
 * a modal that must be agreed to before the file opens in a new tab.
 * No localStorage / cookies — the agreement is per-click, not persisted.
 */
import { useState } from 'react';

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";

interface NDAGateLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function NDAGateLink({ href, children, className, style }: NDAGateLinkProps) {
  const [open, setOpen] = useState(false);

  const agree = () => {
    window.open(href, '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        style={{ ...style, cursor: 'pointer' }}
      >
        {children}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nda-gate-title"
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(30,30,30,0.45)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 520,
              width: '100%',
              padding: 'clamp(26px, 4vw, 36px)',
              borderRadius: 22,
              background: 'rgba(255,255,255,0.98)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              border: '1px solid rgba(43,43,43,0.12)',
              boxShadow: '0 40px 100px rgba(30,30,30,0.30)',
            }}
          >
            <div
              style={{
                fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
                fontSize: 10,
                letterSpacing: 3,
                color: '#0333FF',
                textTransform: 'uppercase',
                marginBottom: 12,
                fontWeight: 600,
              }}
            >
              Confidential — Ecosystem Partner Use
            </div>
            <h3
              id="nda-gate-title"
              style={{
                fontFamily: HELV,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '-0.015em',
                color: '#1E1E1E',
                margin: '0 0 16px',
              }}
            >
              Confidentiality Agreement
            </h3>
            <p
              style={{
                fontFamily: HELV,
                fontSize: 15,
                lineHeight: 1.65,
                color: 'rgba(30,30,30,0.78)',
                margin: '0 0 14px',
              }}
            >
              This document contains confidential and proprietary information belonging to
              COHESION SYNERGY HUBS© and WEL + COHESION. By continuing, you agree to keep its
              contents confidential and to use this material solely for exploring, evaluating,
              or furthering a relationship with the COHESION ecosystem.
            </p>
            <p
              style={{
                fontFamily: HELV,
                fontSize: 15,
                lineHeight: 1.65,
                color: 'rgba(30,30,30,0.78)',
                margin: '0 0 28px',
              }}
            >
              No portion of this material may be copied, distributed, or shared with third
              parties, and no part of this agreement may be used to exploit, circumvent, or act
              against the interests of the COHESION ecosystem or its partners.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={agree}
                style={{
                  padding: '14px 28px',
                  borderRadius: 999,
                  background: '#0333FF',
                  border: '1px solid rgba(3,51,255,0.4)',
                  fontFamily: HELV,
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: '-0.003em',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                I Agree — Continue
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  padding: '14px 28px',
                  borderRadius: 999,
                  background: 'transparent',
                  border: '1px solid rgba(43,43,43,0.24)',
                  fontFamily: HELV,
                  fontSize: 14,
                  fontWeight: 500,
                  letterSpacing: '-0.003em',
                  color: '#1E1E1E',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
