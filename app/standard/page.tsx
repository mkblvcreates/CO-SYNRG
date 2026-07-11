'use client';

/**
 * COHESION SYNERGY v0.22 — Standard Web Experience (/standard)
 *
 * The 2D fallback + reading route. Hero background is the same water +
 * environment engine used on / and /world (components/v17/WaterBackdrop.tsx)
 * — not the flat Living Veil lavender fill retina spatial-OS white system:
 * frosted glass chrome, Helvetica Neue display type, pillar cards matching
 * the deployed white-card deck look, deck panels riding a white paper sheet
 * below.
 */

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { deckPanels } from '@/lib/v17/deck';
import { DeckPanelView } from '@/components/v17/DeckPanelView';
import { HeaderNavV17 } from '@/components/v17/hud/HeaderNavV17';
import { RetinaCopyrightStrip } from '@/components/v17/SpatialCard';
import { motion } from 'framer-motion';

const WaterBackdrop = dynamic(
  () => import('@/components/v17/WaterBackdrop').then((m) => m.WaterBackdrop),
  { ssr: false, loading: () => null }
);

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

export default function StandardPage() {
  return (
    <main style={{ position: 'relative', minHeight: '100vh', background: '#FFFFFF' }}>
      {/* Water backdrop — fixed, full viewport, behind the hero */}
      <WaterBackdrop />

      <HeaderNavV17 context="flat" />

      <div style={{ position: 'relative', zIndex: 3 }}>
        <HeroBeat />
        <PillarCards />

        {/* Paper sheet — deck panels ride white so the read stays retina */}
        <div
          style={{
            position: 'relative',
            background: '#FFFFFF',
            borderRadius: '28px 28px 0 0',
            boxShadow: '0 -22px 60px rgba(30,30,30,0.18)',
          }}
        >
          {deckPanels.slice(1).map((p, i) => (
            <DeckPanelView
              key={p.id}
              panel={p}
              sectionNumber={String(i + 1).padStart(2, '0')}
            />
          ))}

          <TailBeat />
          <RetinaCopyrightStrip />
        </div>
      </div>
    </main>
  );
}

function HeroBeat() {
  const cover = deckPanels[0];
  return (
    <section
      style={{
        position: 'relative',
        minHeight: '86vh',
        padding: 'clamp(72px, 12vh, 160px) clamp(24px, 5vw, 80px) 80px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        maxWidth: 1280,
        margin: '0 auto',
        // Let water pointer interactions pass everywhere except the copy itself
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Eyebrow */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 28,
            fontFamily: MONO,
            fontSize: 11,
            letterSpacing: 3,
            color: '#0333FF',
            textTransform: 'uppercase',
            fontWeight: 600,
          }}
        >
          <span
            aria-hidden
            style={{
              width: 32,
              height: 1,
              background: 'linear-gradient(90deg, #0333FF, transparent)',
            }}
          />
          {cover.eyebrow}
        </div>

        <h1
          style={{
            fontFamily: HELV,
            fontSize: 'clamp(52px, 7vw, 108px)',
            fontWeight: 800,
            letterSpacing: '-0.035em',
            lineHeight: 0.98,
            margin: 0,
            color: '#1E1E1E',
            maxWidth: 1100,
          }}
        >
          {cover.title}
        </h1>

        {cover.subhead && (
          <p
            style={{
              marginTop: 36,
              maxWidth: 760,
              fontFamily: HELV,
              fontSize: 19,
              lineHeight: 1.55,
              color: 'rgba(30,30,30,0.72)',
              letterSpacing: '-0.003em',
              fontWeight: 500,
            }}
          >
            {cover.subhead}
          </p>
        )}

        {/* CTA row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            marginTop: 52,
            pointerEvents: 'auto',
          }}
        >
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '16px 28px',
              background: '#0333FF',
              border: '1px solid rgba(3,51,255,0.4)',
              borderRadius: 999,
              fontFamily: HELV,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '-0.003em',
              color: '#FFFFFF',
              textDecoration: 'none',
            }}
          >
            <span
              aria-hidden
              style={{ width: 8, height: 8, borderRadius: '50%', background: '#FFFFFF' }}
            />
            Enter the World
          </Link>
          <Link
            href="/whitepaper/"
            className="glass-tight"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '16px 28px',
              borderRadius: 999,
              fontFamily: HELV,
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: '-0.003em',
              color: '#1E1E1E',
              textDecoration: 'none',
            }}
          >
            Read the Whitepaper
          </Link>
        </div>

        {/* Field hint */}
        <div
          style={{
            marginTop: 64,
            fontFamily: MONO,
            fontSize: 10,
            letterSpacing: 3,
            color: 'rgba(30,30,30,0.5)',
            textTransform: 'uppercase',
          }}
        >
          Move — the water responds.
        </div>
      </motion.div>
    </section>
  );
}

/** The cover panel's tiles ("People First" / "Civic Innovation" / ...) —
 * fetched from lib/v17/deck.ts but previously unrendered anywhere. Styled
 * to match the white rounded-card deck look. */
function PillarCards() {
  const cover = deckPanels[0];
  if (!cover.tiles?.length) return null;
  return (
    <section
      style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '0 clamp(24px, 5vw, 80px) clamp(48px, 8vh, 120px)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        {cover.tiles.map((tile) => (
          <div
            key={tile.title}
            className="glass"
            style={{
              padding: '26px 24px',
            }}
          >
            <h3
              style={{
                fontFamily: HELV,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '-0.01em',
                color: '#1E1E1E',
                margin: '0 0 10px',
              }}
            >
              {tile.title}
            </h3>
            <p
              style={{
                fontFamily: HELV,
                fontSize: 14,
                lineHeight: 1.55,
                color: 'rgba(30,30,30,0.66)',
                margin: 0,
              }}
            >
              {tile.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function TailBeat() {
  return (
    <section
      style={{
        padding: 'clamp(64px, 9vh, 120px) clamp(24px, 5vw, 80px)',
        maxWidth: 1280,
        margin: '0 auto',
        borderTop: '1px solid rgba(43,43,43,0.14)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 14,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Link
          href="/"
          style={{
            padding: '16px 28px',
            background: '#0333FF',
            border: '1px solid rgba(3,51,255,0.4)',
            borderRadius: 999,
            fontFamily: HELV,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: '-0.003em',
            color: '#FFFFFF',
            textDecoration: 'none',
          }}
        >
          Enter the World
        </Link>
        <Link href="/partnership/" style={ctaStyle}>
          Partnership Channel
        </Link>
        <Link href="/investor-portal/" style={ctaStyle}>
          Diligence Portal
        </Link>
        <Link href="/community-asset-map/" style={ctaStyle}>
          Civic Resource Map
        </Link>
      </div>
    </section>
  );
}

const ctaStyle: React.CSSProperties = {
  padding: '16px 28px',
  background: '#FFFFFF',
  border: '1px solid rgba(43,43,43,0.24)',
  borderRadius: 999,
  fontFamily: HELV,
  fontSize: 15,
  fontWeight: 500,
  letterSpacing: '-0.003em',
  color: '#1E1E1E',
  textDecoration: 'none',
};
