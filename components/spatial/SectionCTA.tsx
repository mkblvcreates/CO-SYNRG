'use client';

import { AppLink as Link } from '@/lib/app-link';

/**
 * SectionCTA — per-section contextual conversion ask.
 *
 * Used at the bottom of every Act I/II section so conversion happens at
 * the moment of relevance — not deferred to the end of the page.
 *
 * Examples per section:
 *   - Hubs           → "Host a Hub"             (#partnership?track=hub)
 *   - CO-LABS        → "Request CO-LABS access" (#partnership?track=colabs)
 *   - Synergy Living → "Residency Inquiry"      (#partnership?track=living)
 *   - Wellness       → "Register as Provider"   (#partnership?track=wellness)
 *   - FACE Market    → "Vendor / Creator Application" (#partnership?track=face)
 *   - Synergy Pods   → "Partner Onramp"         (#partnership?track=pods)
 *   - Asset Map      → "Submit a Community Asset" (#asset-map)
 *   - Landbank       → "Submit a Site"          (#asset-map?track=site)
 *   - Markets        → "2026 Deployable Inquiry"(#partnership?track=market2026)
 *   - Whitepaper     → "Request Executive Briefing" (#investor)
 */

interface Props {
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Optional small caption above the buttons */
  caption?: string;
}

export function SectionCTA({ primary, secondary, caption }: Props) {
  return (
    <div
      data-section-cta
      style={{
        marginTop: '1.75rem',
        paddingTop: '1.4rem',
        borderTop: '1px solid rgba(180, 200, 255, 0.12)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.7rem',
      }}
    >
      {caption && (
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            fontWeight: 600,
            color: 'var(--mid, #9FA0A6)',
            opacity: 0.78,
          }}
        >
          {caption}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.65rem',
          alignItems: 'center',
        }}
      >
        <Link
          href={primary.href}
          data-section-cta-primary
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.72rem 1.3rem',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            textDecoration: 'none',
            color: '#FFFFFF',
            background: 'linear-gradient(180deg, #4A6BD8 0%, #1A2C6E 100%)',
            border: '1px solid rgba(191, 212, 255, 0.32)',
            boxShadow: '0 6px 18px rgba(74, 107, 216, 0.28), inset 0 1px 0 rgba(255,255,255,0.16)',
            transition: 'transform 220ms cubic-bezier(0.2, 0.7, 0.2, 1)',
          }}
        >
          {primary.label}
          <span aria-hidden style={{ marginLeft: 8, opacity: 0.9 }}>→</span>
        </Link>
        {secondary && (
          <Link
            href={secondary.href}
            data-section-cta-secondary
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.72rem 1.2rem',
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              color: 'var(--ink, #E8E8EC)',
              background: 'transparent',
              border: '1px solid rgba(232, 232, 236, 0.24)',
              transition: 'transform 220ms cubic-bezier(0.2, 0.7, 0.2, 1)',
            }}
          >
            {secondary.label}
          </Link>
        )}
      </div>
    </div>
  );
}
