/**
 * COHESION SYNERGY v0.23 — COHZN Operating Cards
 *
 * The nine canonical COHZN glyph carriers as circular sigil cards, matching
 * the reactive-sigil pattern from the flat deck reference: each card
 * carries its real glyph mark (public/glyphs/*.png), a short line, and
 * expands in place on click to the fuller operating-logic read. All copy
 * here is original, written for this app — not reproduced from any
 * external deck or reference site.
 *
 * 9 carriers canonical — do not add or remove items.
 */
'use client';
import { useState } from 'react';

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

interface Carrier {
  code: string;
  glyph: string;
  title: string;
  short: string;
  expanded: string;
}

const CARRIERS: Carrier[] = [
  {
    code: 'COHZN 01',
    glyph: '/glyphs/01-crown.png',
    title: 'Crown',
    short: 'Sovereignty of the human operating spine — dignity as the first design constraint.',
    expanded:
      'Every Hub decision is filtered through this carrier first: does it protect the dignity and agency of the person it serves. Programs, financing, and governance structures that fail this test do not proceed, regardless of efficiency gains elsewhere.',
  },
  {
    code: 'COHZN 02',
    glyph: '/glyphs/02-origin.png',
    title: 'Origin',
    short: 'Phase 0 origination — the discipline that qualifies a site before capital moves.',
    expanded:
      'Origin is the qualifying work: site fit, community need, feasibility, and readiness assessed before a dollar of capital commits. It is the discipline that keeps Phase 0 honest.',
  },
  {
    code: 'COHZN 03',
    glyph: '/glyphs/03-belonging.png',
    title: 'Belonging',
    short: 'The structural welcome — how a Hub reads as owned by the people who use it.',
    expanded:
      'Belonging shows up in the built environment itself: sightlines, entry points, and shared space designed so a Hub reads as accessible and legible from the first visit, not just eventually.',
  },
  {
    code: 'COHZN 04',
    glyph: '/glyphs/04-emergence.png',
    title: 'Emergence',
    short: 'Collective intelligence in practice — outcomes that surface from participation.',
    expanded:
      'Emergence is the carrier that keeps programming responsive: feedback loops and light-touch governance let real use patterns reshape the model, rather than locking in a static blueprint.',
  },
  {
    code: 'COHZN 05',
    glyph: '/glyphs/05-return.png',
    title: 'Return',
    short: 'The cycle discipline — capital and outcomes circulating back, not extracting out.',
    expanded:
      'Return governs how value moves: civic, philanthropic, and market capital lanes are each designed with a path back to the community and the next site, not a one-way extraction.',
  },
  {
    code: 'COHZN 06',
    glyph: '/glyphs/06-blessings.png',
    title: 'Our Blessings',
    short: 'Reciprocity as infrastructure — what a Hub gives and asks for, designed together.',
    expanded:
      'This carrier makes exchange explicit: the give and the receive are specified in the operating model itself, not left to informal goodwill.',
  },
  {
    code: 'COHZN 07',
    glyph: '/glyphs/07-wholeness.png',
    title: 'Wholeness',
    short: 'Systems integration — wellness, workforce, culture, and capital as one spine.',
    expanded:
      'Wholeness is the integration carrier: the discipline of refusing to let wellness, workforce development, culture, and capital operate as separate programs when they are one continuous operating spine.',
  },
  {
    code: 'COHZN 08',
    glyph: '/glyphs/08-synergy.png',
    title: 'Synergy',
    short: 'Interdependence by design — each carrier strengthens the others.',
    expanded:
      'No carrier in this methodology stands alone. Synergy is the explicit acknowledgment that the nine carriers reinforce each other, and that treating any one in isolation weakens the whole spine.',
  },
  {
    code: 'COHZN 09',
    glyph: '/glyphs/09-cooperation.png',
    title: 'Cooperation',
    short: 'Partnership as operating logic, not overlay.',
    expanded:
      'Cooperation closes the loop: civic, capital, and community actors share one execution plan rather than parallel, uncoordinated tracks — the difference between a partnership and a pipeline of separate asks.',
  },
];

// Placeholder intake links — swap for the real Google Form URLs when ready.
const COLLABORATE_FORM_URL = 'https://forms.google.com/collaborate';
const PARTNERSHIP_FORM_URL = 'https://forms.google.com/partnership';

// Raised-emboss glyph badge shadow, matching the circular sigil buttons on
// /world (SpatialNavV17) — reads as a physical button at rest, inverts to
// an inset press when held.
function badgeShadow(isPressed: boolean): string {
  return isPressed
    ? 'inset 2px 3px 6px rgba(30,30,30,0.20), inset -2px -2px 5px rgba(255,255,255,0.6)'
    : '3px 4px 10px -3px rgba(30,30,30,0.30), -2px -2px 6px rgba(255,255,255,0.6), 0 10px 22px -12px rgba(30,30,30,0.35)';
}

export function COHZNOperatingCards() {
  const [openId, setOpenId] = useState<string | null>(null);
  // Transient tactile "pressed" state per glyph badge, independent of the
  // open/collapsed card state — same visionOS emboss depress feel as the
  // /world circular sigil buttons.
  const [pressedId, setPressedId] = useState<string | null>(null);
  const gridCarriers = CARRIERS.slice(0, 8);
  const cooperation = CARRIERS[8];

  return (
    <section
      style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '0 clamp(24px, 5vw, 80px) clamp(56px, 9vh, 140px)',
      }}
    >
      <div style={{ marginBottom: 36 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 14,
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
          COHZN · The Nine Carriers
        </div>
        <h2
          style={{
            fontFamily: HELV,
            fontSize: 'clamp(28px, 3.4vw, 44px)',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: '#1E1E1E',
            margin: '0 0 12px',
          }}
        >
          The operating spine, carrier by carrier.
        </h2>
        <p
          style={{
            fontFamily: HELV,
            fontSize: 16,
            lineHeight: 1.6,
            color: 'rgba(30,30,30,0.66)',
            maxWidth: 640,
            margin: 0,
          }}
        >
          Nine carriers, one continuous logic — the same methodology that shapes every Hub,
          Station, and Campus. Select a carrier to read how it operates.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
        }}
      >
        {gridCarriers.map((c) => {
          const isOpen = openId === c.code;
          const isPressed = pressedId === c.code;
          return (
            <button
              key={c.code}
              onClick={() => setOpenId(isOpen ? null : c.code)}
              onPointerDown={() => setPressedId(c.code)}
              onPointerUp={() => setPressedId(null)}
              onPointerLeave={() => setPressedId((p) => (p === c.code ? null : p))}
              onPointerCancel={() => setPressedId(null)}
              className="glass"
              aria-expanded={isOpen}
              style={{
                textAlign: 'left',
                padding: '24px 22px',
                cursor: 'pointer',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                gridColumn: isOpen ? '1 / -1' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  aria-hidden
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'rgba(179,178,218,0.16)',
                    border: '1px solid rgba(3,51,255,0.18)',
                    flexShrink: 0,
                    boxShadow: badgeShadow(isPressed),
                    transform: isPressed ? 'scale(0.90)' : 'scale(1)',
                    transition: 'transform 150ms cubic-bezier(0.22,1,0.36,1), box-shadow 150ms ease',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.glyph} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
                </span>
                <div>
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 10,
                      letterSpacing: 2,
                      color: '#0333FF',
                      textTransform: 'uppercase',
                      marginBottom: 4,
                    }}
                  >
                    {c.code}
                  </div>
                  <h3
                    style={{
                      fontFamily: HELV,
                      fontSize: 18,
                      fontWeight: 700,
                      letterSpacing: '-0.01em',
                      color: '#1E1E1E',
                      margin: 0,
                    }}
                  >
                    {c.title}
                  </h3>
                </div>
              </div>

              <p
                style={{
                  fontFamily: HELV,
                  fontSize: 14,
                  lineHeight: 1.55,
                  color: 'rgba(30,30,30,0.66)',
                  margin: 0,
                }}
              >
                {c.short}
              </p>

              {isOpen && (
                <>
                  <div style={{ height: 1, background: 'rgba(43,43,43,0.12)', margin: '4px 0' }} />
                  <p
                    style={{
                      fontFamily: HELV,
                      fontSize: 15,
                      lineHeight: 1.65,
                      color: 'rgba(30,30,30,0.78)',
                      margin: 0,
                      maxWidth: 720,
                    }}
                  >
                    {c.expanded}
                  </p>
                  <span
                    style={{
                      alignSelf: 'flex-start',
                      marginTop: 4,
                      padding: '8px 18px',
                      borderRadius: 999,
                      border: '1px solid rgba(43,43,43,0.20)',
                      fontFamily: MONO,
                      fontSize: 10,
                      letterSpacing: 2,
                      textTransform: 'uppercase',
                      color: '#1E1E1E',
                    }}
                  >
                    Collapse
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Cooperation — the closing carrier, always open, full-width beneath
          the 2x4 grid. Two intake pills instead of a collapse toggle since
          this card is the destination, not a facet to browse. */}
      <div
        className="glass"
        style={{
          marginTop: 16,
          padding: '30px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            aria-hidden
            onPointerDown={() => setPressedId('cooperation')}
            onPointerUp={() => setPressedId(null)}
            onPointerLeave={() => setPressedId((p) => (p === 'cooperation' ? null : p))}
            onPointerCancel={() => setPressedId(null)}
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'rgba(179,178,218,0.16)',
              border: '1px solid rgba(3,51,255,0.18)',
              flexShrink: 0,
              boxShadow: badgeShadow(pressedId === 'cooperation'),
              transform: pressedId === 'cooperation' ? 'scale(0.90)' : 'scale(1)',
              transition: 'transform 150ms cubic-bezier(0.22,1,0.36,1), box-shadow 150ms ease',
              cursor: 'pointer',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cooperation.glyph}
              alt=""
              style={{ width: 28, height: 28, objectFit: 'contain' }}
            />
          </span>
          <div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 10,
                letterSpacing: 2,
                color: '#0333FF',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {cooperation.code}
            </div>
            <h3
              style={{
                fontFamily: HELV,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '-0.01em',
                color: '#1E1E1E',
                margin: 0,
              }}
            >
              {cooperation.title}
            </h3>
          </div>
        </div>

        <p
          style={{
            fontFamily: HELV,
            fontSize: 14,
            lineHeight: 1.55,
            color: 'rgba(30,30,30,0.66)',
            margin: 0,
          }}
        >
          {cooperation.short}
        </p>

        <div style={{ height: 1, background: 'rgba(43,43,43,0.12)', margin: '4px 0' }} />

        <p
          style={{
            fontFamily: HELV,
            fontSize: 15,
            lineHeight: 1.65,
            color: 'rgba(30,30,30,0.78)',
            margin: 0,
            maxWidth: 720,
          }}
        >
          {cooperation.expanded}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
          <a
            href={COLLABORATE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '13px 26px',
              borderRadius: 999,
              background: '#0333FF',
              border: '1px solid rgba(3,51,255,0.4)',
              fontFamily: HELV,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '-0.003em',
              color: '#FFFFFF',
              textDecoration: 'none',
            }}
          >
            Collaborate
          </a>
          <a
            href={PARTNERSHIP_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-tight"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '13px 26px',
              borderRadius: 999,
              fontFamily: HELV,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '-0.003em',
              color: '#1E1E1E',
              textDecoration: 'none',
            }}
          >
            Partnership
          </a>
        </div>
      </div>
    </section>
  );
}
