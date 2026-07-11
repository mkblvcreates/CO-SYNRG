'use client';

import { CSSProperties } from 'react';

/**
 * ExecutiveFrameworkDecks — three institutional-readout decks that frame how
 * COHESION SYNERGY moves capital, public benefit, and operating logic.
 *
 *   I.   CAPITAL SPINE — the funding and deployment stack
 *   II.  COMMUNITY BENEFIT — how civic value is generated and measured
 *   III. INTEGRATED OPERATING SPINE — how the platform runs day-to-day
 *
 * Visual language (refs EB3B50C5, 0518A460, C2D55D67, 51048861, 9F0B4427):
 *   • Deep navy-black background
 *   • Silver/chrome 3D bold headlines (OffBit 101 Bold)
 *   • Blue glyph icons in rounded square frames
 *   • Regime-glass cards with bracketed corners
 *   • Monospace SECTION 0X · LABEL header band
 *   • 4-up bento above 2x2 detail cards
 */

interface DeckItem {
  icon: string; // single-glyph SVG path (24x24 viewBox) or emoji-ish symbol
  label: string;
  value: string;
  blurb: string;
}

interface Deck {
  section: string;
  label: string;
  title: string;
  lead: string;
  items: DeckItem[];
  detail: { title: string; body: string }[];
}

// Compact 24x24 SVG path strings — drawn as line glyphs (no fill)
const ICONS = {
  capital: 'M4 18h16M4 14h10M4 10h13M4 6h7',          // bars stack
  flow: 'M4 12h16M16 6l4 6-4 6',                       // arrow rightward
  steward: 'M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7l8-4z', // shield
  pulse: 'M3 12h4l2-6 4 12 2-6h6',                     // ekg
  network: 'M5 5l14 14M5 19l14-14M12 5v14M5 12h14',    // mesh
  spine: 'M12 3v18M7 6l5 3 5-3M7 18l5-3 5 3',           // vertical spine
  field: 'M4 6h16M4 12h16M4 18h16',                    // strata
  seed: 'M12 21c-4 0-7-3-7-7 0-4 3-7 7-7s7 3 7 7c0 4-3 7-7 7zm0-12V3', // seed
};

function Glyph({ d }: { d: string }) {
  return (
    <svg
      width={32}
      height={32}
      viewBox="0 0 24 24"
      aria-hidden
      style={{ display: 'block' }}
    >
      <rect x={1} y={1} width={22} height={22} rx={5}
            fill="none" stroke="rgba(127,184,255,0.55)" strokeWidth={1.2} />
      <path d={d} fill="none" stroke="#9FCFFF" strokeWidth={1.4}
            strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const DECKS: Deck[] = [
  {
    section: 'SECTION 02',
    label: 'CAPITAL SPINE',
    title: 'CAPITAL THAT BUILDS WHAT THE BLOCK NEEDS.',
    lead:
      'Phase 0 origination, qualification, and stewardship. Capital aligned to long-horizon civic infrastructure, not extractive timelines. Tier 1 deployment, 36-month rollover, civic-anchored capital stack.',
    items: [
      { icon: ICONS.capital, label: 'TIER 1',     value: '$10.3M',   blurb: 'Initial deployment for the NU Market Pilot micro-campus.' },
      { icon: ICONS.flow,    label: 'ROLLOVER',   value: '$50M / 36mo', blurb: 'Origin Group Phase 0 rolling capital across qualified sites.' },
      { icon: ICONS.steward, label: 'STEWARDSHIP', value: 'Public + Private', blurb: 'Civic-anchored capital, transparent reporting, regenerative covenants.' },
      { icon: ICONS.pulse,   label: 'Y3 GROSS',  value: '$5.25M',    blurb: 'Mature operating performance projection per hub at steady-state.' },
    ],
    detail: [
      {
        title: 'PHASE 0 ORIGINATION',
        body: 'Site qualification, compliance, community readiness, and capital alignment before any vertical capital is deployed. Stewardship discipline up front lowers risk and shortens activation timelines downstream.',
      },
      {
        title: 'BLENDED CAPITAL STACK',
        body: 'Public infrastructure participation, private aligned-capital, EaaS / energy partnerships, philanthropic capital, and digital-asset payment infrastructure where appropriate — never the headline, always the rails.',
      },
    ],
  },
  {
    section: 'SECTION 03',
    label: 'COMMUNITY BENEFIT',
    title: 'CIVIC VALUE THAT COMPOUNDS.',
    lead:
      'Each hub is graded on continuum-of-care outcomes, workforce flow, cultural circulation, food access, and public-health compatibility. Community benefit is the operating metric, not an afterthought.',
    items: [
      { icon: ICONS.pulse,   label: 'CONTINUUM',   value: 'Of Care',     blurb: 'Wellness, residency, workforce, and culture stitched as one layer.' },
      { icon: ICONS.network, label: 'WORKFORCE',   value: 'Local-first', blurb: 'Apprentice pipelines tied directly to operating roles in the hub.' },
      { icon: ICONS.seed,    label: 'SML.PLNT',    value: 'On-site agri', blurb: 'Roof + sky lab grows food, seeds, and restoration species.' },
      { icon: ICONS.field,   label: 'CULTURE',     value: 'FACE Market', blurb: 'Creator-economy floor for fashion, arts, culture, entertainment.' },
    ],
    detail: [
      {
        title: 'MEASURED, NOT MARKETED',
        body: 'Outcomes are tracked through the Community Asset Map and reviewed quarterly with civic partners. Continuum-of-care indicators, workforce placement, and circulation throughput feed back into operations.',
      },
      {
        title: 'PUBLIC HEALTH COMPATIBLE',
        body: 'Programs aligned to public health frameworks where applicable. WEL9 curriculum integrates upward mobility, restoration, and behavioral wellness so the hub is a public-health asset, not a private island.',
      },
    ],
  },
  {
    section: 'SECTION 04',
    label: 'INTEGRATED OPERATING SPINE',
    title: 'ONE STACK. SIX ZONES. ONE CIRCULATION.',
    lead:
      'The Operating Spine is how every hub is run day-to-day. Six parallel zones (Portal, Neural Gym, Immersion, Restoration, Community, SML.PLNT) circulate through four programmed levels plus two infrastructure levels below grade.',
    items: [
      { icon: ICONS.spine,   label: '4 UP',        value: 'L1 — L4',     blurb: 'Programmed civic + R&D + co-living + regenerative lab levels.' },
      { icon: ICONS.field,   label: '2 DOWN',      value: 'B1 — B2',     blurb: 'Service, mobility, MEP, edge compute, energy storage.' },
      { icon: ICONS.network, label: '6 ZONES',     value: 'Parallel',     blurb: 'Operating programs that thread through every level.' },
      { icon: ICONS.flow,    label: 'CADENCE',     value: 'Listen → Redeploy', blurb: 'Five-beat operating loop runs the hub through each quarter.' },
    ],
    detail: [
      {
        title: 'DEPLOYABLE TEMPLATE',
        body: 'The NU Market Pilot is the canonical reference. Same 4-up / 2-down + 6-zone logic ports to neighborhood nodes, host-city hubs, and international restoration anchors with the same operating spine.',
      },
      {
        title: 'ORBITL ROUTES THE STACK',
        body: 'The ORBITL multi-agent assistant layer routes knowledge, capital, civic asks, and partner intake through the operating spine — so the hub remains coherent as it scales.',
      },
    ],
  },
];

export function ExecutiveFrameworkDecks() {
  return (
    <section
      aria-labelledby="executive-framework-decks"
      style={{
        position: 'relative',
        maxWidth: 1240,
        margin: '0 auto',
        padding: '6rem 1.25rem 4rem 1.25rem',
      }}
    >
      <h2 id="executive-framework-decks" style={{ position: 'absolute', left: -9999 }}>
        Executive Framework Decks
      </h2>
      {DECKS.map((deck) => (
        <DeckBlock key={deck.section} deck={deck} />
      ))}
    </section>
  );
}

function DeckBlock({ deck }: { deck: Deck }) {
  return (
    <div style={deckWrap}>
      {/* Section + label band */}
      <div style={sectionBand}>
        <span style={sectionTag}>{deck.section}</span>
        <span style={sectionDot}>·</span>
        <span style={sectionLabel}>{deck.label}</span>
      </div>

      {/* Chrome headline */}
      <h3 style={chromeHeadline}>{deck.title}</h3>

      <p style={leadCopy}>{deck.lead}</p>

      {/* 4-up bento */}
      <div style={bento4up}>
        {deck.items.map((it) => (
          <article key={it.label} style={bentoCard}>
            <span style={{ ...corner, top: 8, left: 8 }} />
            <span style={{ ...corner, top: 8, right: 8, transform: 'scaleX(-1)' }} />
            <span style={{ ...corner, bottom: 8, left: 8, transform: 'scaleY(-1)' }} />
            <span style={{ ...corner, bottom: 8, right: 8, transform: 'scale(-1,-1)' }} />

            <div style={{ marginBottom: 12 }}>
              <Glyph d={it.icon} />
            </div>
            <div style={bentoLabel}>{it.label}</div>
            <div style={bentoValue}>{it.value}</div>
            <p style={bentoBlurb}>{it.blurb}</p>
          </article>
        ))}
      </div>

      {/* 2x2 detail cards */}
      <div style={detailGrid}>
        {deck.detail.map((d) => (
          <article key={d.title} style={detailCard}>
            <span style={{ ...corner, top: 8, left: 8 }} />
            <span style={{ ...corner, top: 8, right: 8, transform: 'scaleX(-1)' }} />
            <span style={{ ...corner, bottom: 8, left: 8, transform: 'scaleY(-1)' }} />
            <span style={{ ...corner, bottom: 8, right: 8, transform: 'scale(-1,-1)' }} />
            <h4 style={detailTitle}>{d.title}</h4>
            <p style={detailBody}>{d.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Style tokens                                                               */
/* -------------------------------------------------------------------------- */

const deckWrap: CSSProperties = {
  marginBottom: '6rem',
  paddingBottom: '3rem',
  borderBottom: '1px solid rgba(127,184,255,0.08)',
};

const sectionBand: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  fontFamily: 'monospace',
  fontSize: 11,
  letterSpacing: '0.32em',
  textTransform: 'uppercase',
  color: '#7FB8FF',
  opacity: 0.85,
  marginBottom: '1.3rem',
};

const sectionTag: CSSProperties = { color: '#5A8FFF', opacity: 0.85 };
const sectionDot: CSSProperties = { color: '#5A8FFF', opacity: 0.4 };
const sectionLabel: CSSProperties = { color: '#9FCFFF' };

const chromeHeadline: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 'clamp(34px, 5.2vw, 72px)',
  fontWeight: 900,
  letterSpacing: '-0.018em',
  lineHeight: 0.96,
  margin: '0 0 1.4rem 0',
  textTransform: 'uppercase',
  background:
    'linear-gradient(180deg, #F4F8FF 0%, #C5D2E8 38%, #6A7894 62%, #B5C3DB 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const leadCopy: CSSProperties = {
  fontSize: 'clamp(15px, 1.4vw, 17.5px)',
  lineHeight: 1.6,
  color: '#C9D5E8',
  maxWidth: 780,
  margin: '0 0 2.2rem 0',
  opacity: 0.92,
};

const bento4up: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
  gap: '1rem',
  marginBottom: '1.4rem',
};

const bentoCard: CSSProperties = {
  position: 'relative',
  padding: '1.4rem 1.2rem 1.2rem 1.2rem',
  borderRadius: 12,
  border: '1px solid rgba(127,184,255,0.20)',
  background:
    'linear-gradient(160deg, rgba(22,32,68,0.55) 0%, rgba(8,12,28,0.72) 100%)',
  backdropFilter: 'blur(8px)',
  minHeight: 190,
};

const bentoLabel: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: 10.5,
  letterSpacing: '0.24em',
  textTransform: 'uppercase',
  color: '#5A8FFF',
  marginBottom: 6,
  opacity: 0.85,
};

const bentoValue: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 'clamp(20px, 2.2vw, 26px)',
  fontWeight: 800,
  color: '#E8F1FF',
  letterSpacing: '0.01em',
  marginBottom: 8,
};

const bentoBlurb: CSSProperties = {
  fontSize: 12.5,
  color: '#C9D5E8',
  opacity: 0.85,
  lineHeight: 1.55,
  margin: 0,
};

const detailGrid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: '1rem',
};

const detailCard: CSSProperties = {
  position: 'relative',
  padding: '1.6rem 1.4rem',
  borderRadius: 12,
  border: '1px solid rgba(127,184,255,0.16)',
  background:
    'linear-gradient(160deg, rgba(14,22,46,0.55) 0%, rgba(8,12,28,0.78) 100%)',
  backdropFilter: 'blur(8px)',
};

const detailTitle: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 14.5,
  fontWeight: 800,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#9FCFFF',
  margin: '0 0 0.8rem 0',
};

const detailBody: CSSProperties = {
  fontSize: 13.5,
  color: '#C9D5E8',
  lineHeight: 1.6,
  opacity: 0.92,
  margin: 0,
};

const corner: CSSProperties = {
  position: 'absolute',
  width: 14,
  height: 14,
  borderTop: '1.5px solid rgba(127,184,255,0.55)',
  borderLeft: '1.5px solid rgba(127,184,255,0.55)',
  pointerEvents: 'none',
};
