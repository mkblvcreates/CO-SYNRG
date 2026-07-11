'use client';

import { CSSProperties } from 'react';

/**
 * OperatingSpineDeck — the NU Market Pilot 4-up/2-down architecture +
 * 6-zone parallel deck for the Cohesion Synergy Hub micro-campus.
 *
 * Reference: NU Market Pilot Architecture diagram (Wichita / OZ District 1).
 *
 * 4 up (above grade): L1–L4
 *   L4 — CO-LIVING + REGENERATIVE LAB (SML.PLNT)
 *   L3 — INNOVATION R&D + CO-LABS (Incubator / Workspace)
 *   L2 — WEL STATION XR + SPATIAL HUB (Immersion / Media / Training)
 *   L1 — WEL STATION ENTRY + COHESION SPACE (Portal / Market / Dining / Events)
 *
 * 2 down (below grade): B1, B2
 *   B1 — SERVICE + PARKING + LOGISTICS (EV / Loading / MEP)
 *   B2 — DEEP LAB + MICRO DATA CENTER (Compute / Energy / Storage)
 *
 * 6-zone parallel logic (operates across all levels):
 *   01 The Portal · 02 Neural Gym · 03 Immersion Deck
 *   04 Restoration Bay · 05 Community Hub · 06 SML.PLNT
 *
 * Visual language: regime-glass cards, monospace level bands, chrome headlines,
 * blue glyph framing. Plenty of breathing room — no kissing the next CTA.
 */

interface Level {
  band: string;
  title: string;
  programs: string[];
  tone: 'above' | 'below' | 'lobby';
}

const LEVELS: Level[] = [
  {
    band: 'L4 · ABOVE GRADE',
    title: 'CO-LIVING + REGENERATIVE LAB',
    programs: ['SML.PLNT urban agri', 'Seedbank + restoration', 'Co-living suites', 'Roof terrace + sky lab'],
    tone: 'above',
  },
  {
    band: 'L3 · ABOVE GRADE',
    title: 'INNOVATION R&D + CO-LABS',
    programs: ['Project rooms', 'Incubator desks', 'Civic data studios', 'Capital alignment lab'],
    tone: 'above',
  },
  {
    band: 'L2 · ABOVE GRADE',
    title: 'WEL STATION XR + SPATIAL HUB',
    programs: ['Immersion deck (XR / volumetric)', 'Spatial media studio', 'Performance + training', 'Cohesion broadcast'],
    tone: 'above',
  },
  {
    band: 'L1 · GROUND',
    title: 'WEL STATION ENTRY + COHESION SPACE',
    programs: ['Portal + intake', 'FACE Market floor', 'Cohesion kitchen + dining', 'Civic events surface'],
    tone: 'lobby',
  },
  {
    band: 'B1 · BELOW GRADE',
    title: 'SERVICE + PARKING + LOGISTICS',
    programs: ['EV charging stalls', 'Loading + receiving', 'MEP + utilities core', 'Mobility back-end'],
    tone: 'below',
  },
  {
    band: 'B2 · BELOW GRADE',
    title: 'DEEP LAB + MICRO DATA CENTER',
    programs: ['Edge compute racks', 'Thermal + energy storage', 'Secured lab pods', 'Phase 0 origination'],
    tone: 'below',
  },
];

interface Zone {
  number: string;
  name: string;
  blurb: string;
}

const ZONES: Zone[] = [
  { number: '01', name: 'THE PORTAL',        blurb: 'Intake, onboarding, civic welcome surface.' },
  { number: '02', name: 'NEURAL GYM',        blurb: 'Performance, focus, neural wellness training.' },
  { number: '03', name: 'IMMERSION DECK',    blurb: 'XR, volumetric media, spatial storytelling.' },
  { number: '04', name: 'RESTORATION BAY',   blurb: 'Recovery, recalibration, continuum-of-care.' },
  { number: '05', name: 'COMMUNITY HUB',     blurb: 'Marketplace, dining, social, cultural circulation.' },
  { number: '06', name: 'SML.PLNT',          blurb: 'Regenerative lab, urban agri, seedbank, sky terrace.' },
];

const PILOT_STATS = [
  { k: 'SF',          v: '46,400' },
  { k: 'Acres',       v: '0.39' },
  { k: 'Levels',      v: 'B2 → L4' },
  { k: 'Height',      v: '< 50 FT' },
  { k: 'Site',        v: 'Wichita · OZ D1' },
  { k: 'Tier 1',      v: '$10.3M' },
];

export function OperatingSpineDeck() {
  return (
    <section
      aria-labelledby="operating-spine-title"
      style={{
        position: 'relative',
        padding: '8rem 1.25rem 5rem 1.25rem',
        maxWidth: 1240,
        margin: '0 auto',
      }}
    >
      {/* Eyebrow band */}
      <div style={eyebrowBand}>
        SECTION · INTEGRATED OPERATING SPINE · NU MARKET PILOT
      </div>

      {/* Chrome headline */}
      <h2 id="operating-spine-title" style={chromeHeadline}>
        FOUR UP. TWO DOWN.<br/>ONE COHESION HUB.
      </h2>

      <p style={leadCopy}>
        The Integrated Operating Spine is the deployment blueprint behind every
        Cohesion Synergy Hub. Four programmed levels above grade, two
        infrastructure levels below, all stitched together by six parallel zones
        that run vertically through the building.
      </p>

      {/* Stats strip */}
      <div style={statsStrip}>
        {PILOT_STATS.map((s) => (
          <div key={s.k} style={statCell}>
            <div style={statKey}>{s.k}</div>
            <div style={statValue}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* 4-up section */}
      <div style={sectionLabel}>ABOVE GRADE · L1 — L4</div>
      <div style={grid4up}>
        {LEVELS.filter(l => l.tone !== 'below').map((lv) => (
          <LevelCard key={lv.band} level={lv} />
        ))}
      </div>

      {/* 2-down section */}
      <div style={{ ...sectionLabel, marginTop: '3rem' }}>BELOW GRADE · B1 — B2</div>
      <div style={grid2down}>
        {LEVELS.filter(l => l.tone === 'below').map((lv) => (
          <LevelCard key={lv.band} level={lv} below />
        ))}
      </div>

      {/* 6-zone parallel deck */}
      <div style={{ ...sectionLabel, marginTop: '4rem' }}>
        PARALLEL PROGRAMS · OPERATING IN EVERY LEVEL
      </div>
      <h3 style={subHeadline}>SIX ZONES. ONE CIRCULATION.</h3>
      <p style={zoneLead}>
        The six parallel zones run through the stack — the Portal greets at L1,
        the Neural Gym anchors L2, the Immersion Deck threads L2–L3, the Restoration
        Bay sits across L1–L2, the Community Hub circulates L1 + L4, and SML.PLNT
        crowns L4 with regenerative agriculture.
      </p>

      <div style={grid6zone}>
        {ZONES.map((z) => (
          <ZoneCard key={z.number} zone={z} />
        ))}
      </div>

      {/* Utility row — LISTEN → PILOT → MEASURE → ADAPT → REDEPLOY */}
      <div style={utilityRow}>
        {['LISTEN', 'PILOT', 'MEASURE', 'ADAPT', 'REDEPLOY'].map((tag, i) => (
          <span key={tag} style={utilityTag}>
            <span style={utilityTagBracket}>[</span>
            {String(i + 1).padStart(2, '0')} · {tag}
            <span style={utilityTagBracket}>]</span>
          </span>
        ))}
      </div>
    </section>
  );
}

function LevelCard({ level, below = false }: { level: Level; below?: boolean }) {
  return (
    <article style={{ ...levelCard, ...(below ? levelCardBelow : null) }}>
      {/* bracketed corners */}
      <span style={{ ...corner, top: 8, left: 8 }} />
      <span style={{ ...corner, top: 8, right: 8, transform: 'scaleX(-1)' }} />
      <span style={{ ...corner, bottom: 8, left: 8, transform: 'scaleY(-1)' }} />
      <span style={{ ...corner, bottom: 8, right: 8, transform: 'scale(-1,-1)' }} />

      <div style={levelBand}>{level.band}</div>
      <h4 style={levelTitle}>{level.title}</h4>
      <ul style={levelList}>
        {level.programs.map((p) => (
          <li key={p} style={levelItem}>
            <span style={levelBullet} />
            {p}
          </li>
        ))}
      </ul>
    </article>
  );
}

function ZoneCard({ zone }: { zone: Zone }) {
  return (
    <article style={zoneCard}>
      <span style={{ ...corner, top: 8, left: 8 }} />
      <span style={{ ...corner, top: 8, right: 8, transform: 'scaleX(-1)' }} />
      <span style={{ ...corner, bottom: 8, left: 8, transform: 'scaleY(-1)' }} />
      <span style={{ ...corner, bottom: 8, right: 8, transform: 'scale(-1,-1)' }} />
      <div style={zoneNumber}>{zone.number}</div>
      <div style={zoneName}>{zone.name}</div>
      <p style={zoneBlurb}>{zone.blurb}</p>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Style tokens                                                               */
/* -------------------------------------------------------------------------- */

const eyebrowBand: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: 11,
  letterSpacing: '0.34em',
  textTransform: 'uppercase',
  color: '#7FB8FF',
  opacity: 0.82,
  marginBottom: '1.2rem',
};

const chromeHeadline: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 'clamp(36px, 5.5vw, 76px)',
  fontWeight: 900,
  letterSpacing: '-0.02em',
  lineHeight: 0.95,
  margin: '0 0 1.6rem 0',
  textTransform: 'uppercase',
  background:
    'linear-gradient(180deg, #F4F8FF 0%, #C5D2E8 38%, #6A7894 62%, #B5C3DB 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  textShadow: '0 1px 0 rgba(255,255,255,0.05)',
};

const subHeadline: CSSProperties = {
  ...chromeHeadline,
  fontSize: 'clamp(28px, 4vw, 52px)',
  margin: '0.4rem 0 1rem 0',
};

const leadCopy: CSSProperties = {
  fontSize: 'clamp(15px, 1.5vw, 18px)',
  lineHeight: 1.6,
  color: '#C9D5E8',
  maxWidth: 760,
  margin: '0 0 2.4rem 0',
  opacity: 0.92,
};

const zoneLead: CSSProperties = {
  ...leadCopy,
  margin: '0 0 1.8rem 0',
};

const sectionLabel: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: 10.5,
  letterSpacing: '0.28em',
  textTransform: 'uppercase',
  color: '#5A8FFF',
  opacity: 0.75,
  margin: '1.2rem 0 1rem 0',
};

const statsStrip: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: '0.8rem',
  marginBottom: '3rem',
  padding: '1.1rem 1.2rem',
  border: '1px solid rgba(127,184,255,0.22)',
  borderRadius: 10,
  background:
    'linear-gradient(180deg, rgba(14,20,42,0.78) 0%, rgba(6,10,24,0.85) 100%)',
  backdropFilter: 'blur(14px) saturate(140%)',
  WebkitBackdropFilter: 'blur(14px) saturate(140%)',
  boxShadow: '0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.55)',
};

const statCell: CSSProperties = {
  textAlign: 'center',
  padding: '0.4rem 0.6rem',
};

const statKey: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: 10,
  letterSpacing: '0.22em',
  textTransform: 'uppercase',
  color: '#7FB8FF',
  opacity: 0.7,
  marginBottom: 4,
};

const statValue: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 'clamp(18px, 2vw, 22px)',
  color: '#E8F1FF',
  fontWeight: 700,
};

const grid4up: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '1rem',
};

const grid2down: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: '1rem',
};

const grid6zone: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '1rem',
};

const levelCard: CSSProperties = {
  position: 'relative',
  padding: '1.6rem 1.4rem 1.4rem 1.4rem',
  borderRadius: 12,
  border: '1px solid rgba(127,184,255,0.20)',
  background:
    'linear-gradient(160deg, rgba(28,42,82,0.62) 0%, rgba(10,16,38,0.72) 100%)',
  backdropFilter: 'blur(8px)',
  minHeight: 220,
};

const levelCardBelow: CSSProperties = {
  background:
    'linear-gradient(160deg, rgba(40,24,68,0.62) 0%, rgba(14,8,32,0.78) 100%)',
  borderColor: 'rgba(180,140,255,0.22)',
};

const corner: CSSProperties = {
  position: 'absolute',
  width: 14,
  height: 14,
  borderTop: '1.5px solid rgba(127,184,255,0.55)',
  borderLeft: '1.5px solid rgba(127,184,255,0.55)',
  pointerEvents: 'none',
};

const levelBand: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: 10,
  letterSpacing: '0.24em',
  textTransform: 'uppercase',
  color: '#5A8FFF',
  marginBottom: 10,
  opacity: 0.85,
};

const levelTitle: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 'clamp(17px, 1.8vw, 20px)',
  fontWeight: 800,
  letterSpacing: '0.015em',
  lineHeight: 1.18,
  color: '#E8F1FF',
  margin: '0 0 0.9rem 0',
  textTransform: 'uppercase',
};

const levelList: CSSProperties = {
  listStyle: 'none',
  padding: 0,
  margin: 0,
};

const levelItem: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 13,
  color: '#C9D5E8',
  marginBottom: 6,
  opacity: 0.92,
};

const levelBullet: CSSProperties = {
  width: 5,
  height: 5,
  borderRadius: '50%',
  background: '#7FB8FF',
  boxShadow: '0 0 6px #7FB8FF',
  flex: '0 0 5px',
};

const zoneCard: CSSProperties = {
  position: 'relative',
  padding: '1.4rem 1.2rem 1.2rem 1.2rem',
  borderRadius: 12,
  border: '1px solid rgba(127,184,255,0.22)',
  background:
    'linear-gradient(160deg, rgba(22,32,68,0.55) 0%, rgba(8,12,28,0.72) 100%)',
  backdropFilter: 'blur(8px)',
  minHeight: 160,
};

const zoneNumber: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 28,
  fontWeight: 900,
  color: '#7FB8FF',
  letterSpacing: '0.04em',
  marginBottom: 4,
  opacity: 0.95,
};

const zoneName: CSSProperties = {
  fontFamily: "'OffBit 101Bold', 'OffBit', sans-serif",
  fontSize: 14,
  fontWeight: 800,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: '#E8F1FF',
  marginBottom: 8,
};

const zoneBlurb: CSSProperties = {
  fontSize: 12.5,
  color: '#C9D5E8',
  opacity: 0.85,
  lineHeight: 1.55,
  margin: 0,
};

const utilityRow: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: '0.8rem',
  marginTop: '3rem',
  padding: '1rem 0',
  borderTop: '1px solid rgba(127,184,255,0.14)',
};

const utilityTag: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: 11,
  letterSpacing: '0.22em',
  textTransform: 'uppercase',
  color: '#7FB8FF',
  opacity: 0.88,
};

const utilityTagBracket: CSSProperties = {
  color: '#5A8FFF',
  opacity: 0.6,
  margin: '0 4px',
};
