'use client';

/**
 * Origin Gate glyph contact sheet — renders all 14 archetype marks in a
 * 2×7 grid that mirrors the canonical reference, so we can pick the 8
 * that ride the WEL9 satellite neurons.
 */

const GLYPHS: Array<{ id: string; name: string }> = [
  { id: '01-spiral', name: 'Spiral' },
  { id: '02-inhabitant', name: 'Inhabitant' },
  { id: '03-sprout-trinity', name: 'Sprout-Trinity' },
  { id: '04-comma-spiral', name: 'Comma-Spiral' },
  { id: '05-linked-rings', name: 'Linked Rings' },
  { id: '06-comma-spiral-mirror', name: 'Comma-Spiral Mirror' },
  { id: '07-iris', name: 'Iris' },
  { id: '08-rain-hand', name: 'Rain-Hand' },
  { id: '09-double-orb', name: 'Double-Orb' },
  { id: '10-target', name: 'Target' },
  { id: '11-keyhole', name: 'Keyhole' },
  { id: '12-crown-temple', name: 'Crown-Temple' },
  { id: '13-arch', name: 'Arch' },
  { id: '14-tablet', name: 'Tablet' },
];

const CYAN = '#4FB8FF';
const INDIGO = '#04081C';

export default function GlyphSheetPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: INDIGO,
        padding: '40px 32px 64px',
        color: '#E8DDFF',
        fontFamily: 'monospace',
      }}
    >
      <header style={{ marginBottom: 28 }}>
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.34em',
            color: '#C8A4FF',
            opacity: 0.7,
            textTransform: 'uppercase',
          }}
        >
          COHESION SYNERGY · V0.12 · ORIGIN GATES · 14-MARK SHEET
        </div>
        <h1
          style={{
            fontFamily: 'OffBit 101Bold, monospace',
            fontSize: 'clamp(28px, 3.8vw, 44px)',
            letterSpacing: '0.04em',
            margin: '8px 0 6px',
            textTransform: 'uppercase',
            color: CYAN,
          }}
        >
          ORIGIN GATE
        </h1>
        <p
          style={{
            fontSize: 12,
            color: '#A8B3CC',
            maxWidth: 720,
            lineHeight: 1.6,
            opacity: 0.85,
          }}
        >
          All 14 canonical archetype marks, rendered cyan-on-indigo to match
          the WEL9 hero environment. Pick the 8 that ride the satellite
          pod-neurons around Solea.
        </p>
      </header>

      {/* Painterly grain filter — SVG turbulence overlay so the glyphs
          read brushed/rasterised rather than vector-clean. */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id="painterly-grain" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="3" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
            <feComposite in2="SourceGraphic" operator="in" />
            <feComposite in="SourceGraphic" operator="over" />
          </filter>
        </defs>
      </svg>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 18,
          maxWidth: 1280,
        }}
      >
        {GLYPHS.map((g, i) => (
          <div
            key={g.id}
            style={{
              position: 'relative',
              aspectRatio: '1 / 1',
              background:
                'radial-gradient(circle at 50% 45%, rgba(79,184,255,0.12) 0%, rgba(8,12,28,0.4) 70%, rgba(0,0,0,0) 100%)',
              border: '1px solid rgba(79,184,255,0.25)',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 18,
            }}
          >
            {/* glyph */}
            <img
              src={`/glyphs/${g.id}.svg`}
              alt={g.name}
              style={{
                width: '74%',
                height: '74%',
                filter:
                  `drop-shadow(0 0 6px ${CYAN})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 6,
                left: 0,
                right: 0,
                textAlign: 'center',
                fontSize: 9,
                letterSpacing: '0.18em',
                color: '#9FE4FF',
                opacity: 0.7,
                textTransform: 'uppercase',
              }}
            >
              {String(i + 1).padStart(2, '0')} · {g.name}
            </div>
          </div>
        ))}
      </div>

      <footer
        style={{
          marginTop: 40,
          fontSize: 10,
          letterSpacing: '0.18em',
          color: '#6B7A99',
          textTransform: 'uppercase',
          opacity: 0.6,
        }}
      >
        Pick 8 marks for the satellite ring. Solea remains glyph-free.
      </footer>
    </main>
  );
}
