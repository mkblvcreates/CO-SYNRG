'use client';

import { AppLink as Link } from '@/lib/app-link';

/**
 * AlignmentRail — the three-CTA alignment strip.
 *
 * COHESION's three primary conversion functions:
 *   1. Partnership          — innovation, civic, FACE, advisory entry points
 *   2. Investor Portal      — capital alignment (private, application-gated)
 *   3. Community Asset Map  — civic asset / site / partner submission
 *
 * Per the platform's conversion model (per-section contextual CTAs + three
 * alignment beats), this component renders at three landmark moments:
 *
 *   - hero  → immediately under the EMERGE TOGETHER welcome (variant="hero")
 *   - mid   → immediately after the Act II micro-campus climax, before the
 *             post-climax resolution sections begin (variant="mid")
 *   - footer → at the bottom of the JOIN section (variant="footer")
 *
 * The rail intentionally never appears elsewhere — that's the job of the
 * per-section `SectionCTA` contextual button.
 */

export type AlignmentRailVariant = 'hero' | 'mid' | 'footer';

interface Props {
  variant: AlignmentRailVariant;
  /** Optional eyebrow above the rail (defaults vary by variant) */
  eyebrow?: string;
  /** Optional headline above the rail (defaults vary by variant) */
  headline?: string;
}

const DEFAULTS: Record<AlignmentRailVariant, { eyebrow: string; headline: string }> = {
  hero: {
    eyebrow: 'ALIGNMENT',
    headline: 'Find your place in the build.',
  },
  mid: {
    eyebrow: 'NOW THAT THE CAMPUS STANDS — ALIGN',
    headline: 'The platform converts on alignment, not volume.',
  },
  footer: {
    eyebrow: 'BEGIN ALIGNMENT',
    headline: 'Partnership · Capital · Community Asset Mapping.',
  },
};

export function AlignmentRail({ variant, eyebrow, headline }: Props) {
  const fallback = DEFAULTS[variant];
  const eb = eyebrow ?? fallback.eyebrow;
  const hl = headline ?? fallback.headline;

  // Visual treatment scales gently per variant
  const isHero = variant === 'hero';
  const isMid = variant === 'mid';
  const isFooter = variant === 'footer';

  return (
    <section
      data-alignment-rail={variant}
      aria-label={`Alignment rail — ${variant}`}
      style={{
        position: 'relative',
        margin: isHero ? '2.25rem auto 0' : isMid ? '4rem auto 2rem' : '3rem auto 0',
        maxWidth: 1100,
        padding: isMid ? '2.4rem 1.6rem 2.6rem' : '1.8rem 1.4rem',
        borderRadius: 22,
        background: isMid
          ? 'linear-gradient(180deg, rgba(20, 30, 52, 0.55) 0%, rgba(11, 13, 16, 0.65) 100%)'
          : 'linear-gradient(180deg, rgba(20, 30, 52, 0.35) 0%, rgba(11, 13, 16, 0.45) 100%)',
        border: '1px solid rgba(180, 200, 255, 0.14)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        boxShadow: isMid
          ? '0 18px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(180,200,255,0.08)'
          : '0 10px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(180,200,255,0.06)',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 11,
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          fontWeight: 700,
          color: 'var(--mid, #9FA0A6)',
          opacity: 0.88,
          marginBottom: '0.6rem',
        }}
      >
        {eb}
      </div>
      <div
        style={{
          fontSize: isMid ? 'clamp(22px, 2.6vw, 32px)' : 'clamp(18px, 2vw, 24px)',
          fontWeight: 600,
          letterSpacing: '-0.01em',
          lineHeight: 1.2,
          marginBottom: '1.4rem',
          color: 'var(--ink, #E8E8EC)',
        }}
      >
        {hl}
      </div>
      <nav
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.85rem',
          justifyContent: 'center',
          alignItems: 'center',
        }}
        aria-label="Three primary alignment paths"
      >
        <RailButton href="#partnership" tone="primary">
          Apply for Partnership
        </RailButton>
        <RailButton href="#investor" tone="primary">
          Enter Investor Portal
        </RailButton>
        <RailButton href="#asset-map" tone="ghost">
          Add to Asset Map
        </RailButton>
      </nav>
      {isFooter && (
        <p style={{ fontSize: 12, opacity: 0.6, marginTop: '1.2rem', maxWidth: 640, marginLeft: 'auto', marginRight: 'auto' }}>
          Application required. No public solicitation of securities. All capital materials are preliminary
          and informational unless governed by executed agreements.
        </p>
      )}
    </section>
  );
}

function RailButton({
  href,
  tone,
  children,
}: {
  href: string;
  tone: 'primary' | 'ghost';
  children: React.ReactNode;
}) {
  const primary = tone === 'primary';
  return (
    <Link
      href={href}
      data-rail-cta={tone}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0.85rem 1.6rem',
        borderRadius: 999,
        fontSize: 13.5,
        fontWeight: 600,
        letterSpacing: '0.04em',
        textDecoration: 'none',
        textTransform: 'uppercase',
        transition: 'transform 280ms cubic-bezier(0.2, 0.7, 0.2, 1), background 220ms ease, border-color 220ms ease',
        background: primary
          ? 'linear-gradient(180deg, #4A6BD8 0%, #1A2C6E 100%)'
          : 'transparent',
        color: primary ? '#FFFFFF' : 'var(--ink, #E8E8EC)',
        border: primary
          ? '1px solid rgba(191, 212, 255, 0.32)'
          : '1px solid rgba(232, 232, 236, 0.28)',
        boxShadow: primary
          ? '0 8px 24px rgba(74, 107, 216, 0.32), inset 0 1px 0 rgba(255,255,255,0.18)'
          : 'none',
      }}
    >
      {children}
    </Link>
  );
}
