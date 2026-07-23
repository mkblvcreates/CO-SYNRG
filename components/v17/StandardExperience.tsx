'use client';

/**
 * COHESION SYNERGY v0.23 — Standard Web Experience
 *
 * The shared 2D fallback + reading experience, rendered identically by
 * both /standard and /whitepaper (the old separate GlassCard-based
 * whitepaper route didn't match the retina spatial-OS system built
 * everywhere else, so it was retired in favor of reusing this).
 *
 * Hero background is the Living Veil (components/veil/LivingVeilCanvas.tsx)
 * — the cursor-tracking dissolve that reveals the registration board
 * beneath, carrying the "essence of the operating model" (structure
 * revealed by attention/interaction). Retina spatial-OS white system
 * otherwise: frosted glass chrome, Helvetica Neue display type, pillar
 * cards matching the deployed white-card deck look, deck panels riding a
 * white paper sheet below.
 */

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { deckPanels } from '@/lib/v17/deck';
import { DeckPanelView } from '@/components/v17/DeckPanelView';
import { HeaderNavV17 } from '@/components/v17/hud/HeaderNavV17';
import { RetinaCopyrightStrip } from '@/components/v17/SpatialCard';
import { COHZNOperatingCards } from '@/components/v17/COHZNOperatingCards';
import { NDAGateLink } from '@/components/v17/NDAGateLink';
import { TeamSection } from '@/components/v17/TeamSection';
import { scrollToTarget } from '@/lib/v17/lenisInstance';
import { motion } from 'framer-motion';

const LivingVeilCanvas = dynamic(
  () => import('@/components/veil/LivingVeilCanvas').then((m) => m.LivingVeilCanvas),
  { ssr: false }
);

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

export function StandardExperience() {
  return (
    <main style={{ position: 'relative', minHeight: '100vh', background: '#FFFFFF' }}>
      {/* Interactive veil — cursor-tracking dissolve, fixed full viewport */}
      <LivingVeilCanvas />

      <HeaderNavV17 context="flat" />

      <div style={{ position: 'relative', zIndex: 3 }}>
        <HeroBeat />
        <PillarCards />
        <COHZNOperatingCards />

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

          <TeamSection />
          <MaterialsBeat />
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
        // Let veil pointer interactions pass everywhere except the copy itself
        pointerEvents: 'none',
      }}
    >
      {/* Mobile: a little more air under the headline so the subhead and the
          CTA row that follows it sit lower in the frame. The veil's resting
          aperture is separately parked below the copy on touch devices (see
          LivingVeilCanvas), so this spacing is purely for rhythm rather than
          having to clear a dark spot. */}
      <style
        dangerouslySetInnerHTML={{
          __html: `@media (max-width: 767px){
  .hero-subhead{ margin-top: 64px !important; }
}`,
        }}
      />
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
            className="hero-subhead"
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
          <NDAGateLink
            href="/decks/cohesion-synergy-hubs-universal-partner-deck.pdf"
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
              border: 'none',
            }}
          >
            Read the Whitepaper
          </NDAGateLink>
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
          Move — the veil dissolves. Press and hold — the board activates.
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

const DECKS: { href: string; label: string; note: string }[] = [
  {
    href: '/decks/cohesion-synergy-hubs-full-business-plan.pdf',
    label: 'Full Business Plan',
    note: 'Ecosystem Partner Pass',
  },
  {
    href: '/decks/cohesion-synergy-hubs-universal-partner-deck.pdf',
    label: 'Universal Partner Deck',
    note: 'External partner overview',
  },
  {
    href: '/decks/cohesion-hubs-cra-community-impact-framework.pdf',
    label: 'CRA Community Impact Framework',
    note: 'Deployment + replication model',
  },
  {
    href: '/decks/cohesion-origin-group-fund-operating-architecture.pdf',
    label: 'Origin Group Fund',
    note: 'Operating architecture',
  },
];

function MaterialsBeat() {
  return (
    <section
      style={{
        padding: 'clamp(48px, 7vh, 96px) clamp(24px, 5vw, 80px) 0',
        maxWidth: 1280,
        margin: '0 auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          marginBottom: 24,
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
          style={{ width: 32, height: 1, background: 'linear-gradient(90deg, #0333FF, transparent)' }}
        />
        Materials
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 14,
        }}
      >
        {DECKS.map((d) => (
          <NDAGateLink
            key={d.href}
            href={d.href}
            className="glass"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '18px 20px',
              width: '100%',
              textAlign: 'left',
              textDecoration: 'none',
              color: '#1E1E1E',
            }}
          >
            <div>
              <div style={{ fontFamily: HELV, fontSize: 15, fontWeight: 700, letterSpacing: '-0.005em' }}>
                {d.label}
              </div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 10,
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                  color: 'rgba(30,30,30,0.5)',
                  marginTop: 4,
                }}
              >
                {d.note}
              </div>
            </div>
            <span aria-hidden style={{ color: '#0333FF', fontSize: 18 }}>
              ↓
            </span>
          </NDAGateLink>
        ))}
      </div>
    </section>
  );
}

function TailBeat() {
  const scrollToPanel = (id: string) => {
    const el = document.getElementById(`panel-${id}`);
    if (el) scrollToTarget(el);
  };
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
        <button type="button" onClick={() => scrollToPanel('partner-readiness')} style={{ ...ctaStyle, cursor: 'pointer' }}>
          Partnership Channel
        </button>
        <button type="button" onClick={() => scrollToPanel('capital-spine')} style={{ ...ctaStyle, cursor: 'pointer' }}>
          Diligence Portal
        </button>
        <button type="button" onClick={() => scrollToPanel('community-benefit')} style={{ ...ctaStyle, cursor: 'pointer' }}>
          Civic Resource Map
        </button>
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
