'use client';

import { AppLink } from '@/lib/app-link';
import { CoMarkSvg } from '@/components/ui/CoMarkSvg';

/**
 * GlobalFooter — slim, single row.
 *
 * Mark · 6 inline links · copyright.
 * Stacks vertically below 720px. No multi-column directory dump.
 */

const FOOTER_LINKS = [
  { label: 'Ecosystem', href: '/ecosystem/synergy-hubs' },
  { label: 'Markets', href: '/deployable-markets' },
  { label: 'Whitepaper', href: '/whitepaper' },
  { label: 'Partnership', href: '/partnership' },
  { label: 'Investor Portal', href: '/investor-portal' },
  { label: 'Join', href: '/join' },
];

export function GlobalFooter() {
  return (
    <footer
      role="contentinfo"
      style={{
        position: 'relative',
        zIndex: 10,
        background: '#FFFFFF',
        borderTop: '1px solid rgba(43,43,43,0.14)',
        color: 'var(--ash)',
        padding: '20px 20px',
        fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
        fontSize: 12,
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        {/* Left: mark + copyright */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CoMarkSvg height={18} />
          <span style={{ fontSize: 11, letterSpacing: '0.06em', color: 'var(--ash)', fontFamily: 'var(--font-mono)' }}>
            © 2026 WEL + COHESION
          </span>
        </div>

        {/* Center: nav links */}
        <nav
          aria-label="Footer navigation"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 18,
            justifyContent: 'center',
          }}
        >
          {FOOTER_LINKS.map((l) => (
            <AppLink
              key={l.href}
              href={l.href}
              style={{
                color: 'var(--bone)',
                textDecoration: 'none',
                fontSize: 12,
                fontWeight: 500,
                transition: 'color 120ms ease',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = 'var(--indigo)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = 'var(--bone)';
              }}
            >
              {l.label}
            </AppLink>
          ))}
        </nav>

        {/* Right: small tagline */}
        <div style={{ fontSize: 11, color: 'var(--ash)', letterSpacing: '0.04em', fontFamily: 'var(--font-mono)' }}>
          Regenerative civic infrastructure
        </div>
      </div>
    </footer>
  );
}
