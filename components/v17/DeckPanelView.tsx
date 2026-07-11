/**
 * COHESION SYNERGY v0.18 — Deck Panel View (retina type)
 *
 * Renders a single DeckPanel using SpatialCard primitives. Same component
 * is consumed by:
 *   - the flat home (/) as a stacked deck section, with a per-panel
 *     "VIEW FULL PAGE →" CTA routing to the corresponding flat sub-page.
 *   - the world overlay (/world) inside WorldCardOverlay, mounted at a
 *     camera beat — overlay variant hides the CTA (world navigation is
 *     handled by the header).
 *
 * All headings + body use Archivo at Apple-retina scale.
 * Monospace is reserved for small data labels (section meta, taxonomy,
 * numeric stat labels).
 */
'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import type { DeckPanel } from '@/lib/v17/deck';
import { SpatialCard, ChromeHeading, TaxonomyStrip, RetinaCta } from './SpatialCard';

const HELV = '"Helvetica Neue", HelveticaNeue, Helvetica, Inter, Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

/** Map deck panel id → flat sub-page route + CTA label */
const PANEL_LINK: Record<string, { href: string; label: string } | null> = {
  cover: null, // hero — no CTA
  'wellness-civic': { href: '/ecosystem', label: 'Explore the Ecosystem' },
  'strategic-scope': { href: '/architecture', label: 'View the Architecture' },
  'capital-spine': { href: '/investor-portal', label: 'Open Investor Portal' },
  'operating-spine': { href: '/ecosystem/synergy-hubs', label: 'Synergy Hubs' },
  'community-benefit': { href: '/community-asset-map', label: 'Community Asset Map' },
  'partner-readiness': { href: '/partnership', label: 'Partner Readiness' },
};

interface DeckPanelViewProps {
  panel: DeckPanel;
  /** "01" .. "06" — section number stamp; if absent, derived from panel.section */
  sectionNumber?: string;
  /** condensed = world overlay (smaller, single column) */
  variant?: 'flat' | 'overlay';
}

export function DeckPanelView({
  panel,
  sectionNumber,
  variant = 'flat',
}: DeckPanelViewProps) {
  const compact = variant === 'overlay';
  void sectionNumber;

  const link = PANEL_LINK[panel.id];
  const showCta = !compact && link !== null && link !== undefined;

  return (
    <section
      id={`panel-${panel.id}`}
      style={{
        position: 'relative',
        padding: compact ? '24px' : 'clamp(72px, 10vh, 140px) clamp(20px, 5vw, 80px)',
        maxWidth: compact ? 760 : 1280,
        margin: '0 auto',
        fontFamily: HELV,
      }}
    >
      {/* Header block */}
      <div style={{ marginBottom: compact ? 28 : 64 }}>
        {panel.section && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginBottom: 24,
              fontFamily: MONO,
              fontSize: 11,
              letterSpacing: '0.28em',
              color: '#0333FF',
              textTransform: 'uppercase',
            }}
          >
            <span
              aria-hidden
              style={{
                width: 40,
                height: 1,
                background: 'linear-gradient(90deg, #4aa6ff, transparent)',
              }}
            />
            {panel.section}
          </motion.div>
        )}
        <ChromeHeading size={compact ? 'lg' : 'xl'}>{panel.title}</ChromeHeading>
        {panel.eyebrow && (
          <div
            style={{
              marginTop: 22,
              fontFamily: MONO,
              fontSize: compact ? 11 : 12,
              letterSpacing: '0.22em',
              color: 'rgba(207,232,255,0.65)',
              textTransform: 'uppercase',
            }}
          >
            {panel.eyebrow}
          </div>
        )}
        {panel.subhead && (
          <p
            style={{
              marginTop: compact ? 18 : 28,
              maxWidth: 820,
              fontFamily: HELV,
              fontSize: compact ? 17 : 21,
              lineHeight: 1.5,
              color: 'rgba(30,30,30,0.82)',
              fontWeight: 300,
              letterSpacing: '-0.005em',
            }}
          >
            {panel.subhead}
          </p>
        )}
      </div>

      {/* Pull-quote (Operating Spine) */}
      {panel.pullquote && (
        <div
          style={{
            margin: compact ? '0 0 26px' : '0 0 52px',
            padding: '28px 32px',
            borderLeft: '2px solid #4aa6ff',
            background:
              'linear-gradient(90deg, rgba(74,166,255,0.06) 0%, rgba(74,166,255,0) 100%)',
            fontFamily: HELV,
            fontSize: compact ? 19 : 26,
            lineHeight: 1.4,
            color: '#1E1E1E',
            fontWeight: 300,
            letterSpacing: '-0.015em',
          }}
        >
          {panel.pullquote}
        </div>
      )}

      {/* Stats row (Capital Spine) — retina-scale numerals */}
      {panel.stats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact
              ? 'repeat(2, 1fr)'
              : 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: compact ? 14 : 20,
            marginBottom: compact ? 26 : 52,
          }}
        >
          {panel.stats.map((s, i) => (
            <SpatialCard
              key={s.label}
              variant="tile"
              delay={i * 0.05}
              body={
                <div style={{ textAlign: 'left' }}>
                  <div
                    style={{
                      fontFamily: HELV,
                      fontSize: compact ? 32 : 'clamp(36px, 4vw, 52px)',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                      background:
                        'linear-gradient(180deg, #ffffff 0%, #e6f0fa 55%, #c8d5e6 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      lineHeight: 1,
                      marginBottom: 12,
                    }}
                  >
                    {s.amount}
                  </div>
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 10,
                      letterSpacing: '0.22em',
                      color: 'rgba(207,232,255,0.65)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}

      {/* Tiles grid */}
      {panel.tiles && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact
              ? '1fr'
              : panel.tiles.length === 4
                ? 'repeat(auto-fit, minmax(280px, 1fr))'
                : 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: compact ? 14 : 20,
            marginBottom: compact ? 26 : 52,
          }}
        >
          {panel.tiles.map((t, i) => (
            <SpatialCard
              key={(t.index || '') + t.title}
              variant="tile"
              numeral={t.index}
              title={t.title}
              body={t.body}
              delay={i * 0.04}
            />
          ))}
        </div>
      )}

      {/* Zone table (Operating Spine) */}
      {panel.zones && (
        <SpatialCard
          variant="panel"
          meta="MICRO-CAMPUS ZONES"
          delay={0.08}
          style={{ marginBottom: compact ? 26 : 52 }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: compact ? '1fr' : 'auto 1fr',
              gap: '16px 32px',
              fontFamily: HELV,
              fontSize: 15,
              marginTop: 8,
            }}
          >
            {panel.zones.map((z) => (
              <ZoneRow key={z.name} zone={z} />
            ))}
          </div>
        </SpatialCard>
      )}

      {/* Lists (Capital sources/uses, Activation sequence) */}
      {panel.lists && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact
              ? '1fr'
              : panel.lists.length === 1
                ? '1fr'
                : 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: compact ? 14 : 20,
            marginBottom: compact ? 26 : 52,
          }}
        >
          {panel.lists.map((l) => (
            <SpatialCard
              key={l.heading}
              variant="panel"
              title={l.heading}
              body={
                <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                  {l.items.map((it) => (
                    <li
                      key={it}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 14,
                        padding: '12px 0',
                        borderTop: '1px solid rgba(135,170,210,0.10)',
                        fontFamily: HELV,
                        fontSize: 16,
                        lineHeight: 1.55,
                      }}
                    >
                      <span
                        style={{
                          color: '#0333FF',
                          fontSize: 10,
                          marginTop: 8,
                          flexShrink: 0,
                        }}
                      >
                        ◆
                      </span>
                      <span style={{ color: 'rgba(30,30,30,0.78)' }}>{it}</span>
                    </li>
                  ))}
                </ul>
              }
            />
          ))}
        </div>
      )}

      {/* Closing paragraph */}
      {panel.closing && (
        <p
          style={{
            maxWidth: 880,
            margin: '0 0 40px',
            fontFamily: HELV,
            fontSize: compact ? 16 : 18,
            lineHeight: 1.65,
            color: 'rgba(30,30,30,0.78)',
            borderTop: '1px solid rgba(43,43,43,0.08)',
            paddingTop: 28,
            fontWeight: 400,
          }}
        >
          {panel.closing}
        </p>
      )}

      {/* Bottom taxonomy strip */}
      {panel.strip && (
        <TaxonomyStrip
          items={panel.strip}
          style={{ marginBottom: compact ? 0 : 32 }}
        />
      )}

      {/* "VIEW FULL PAGE →" CTA — flat home only */}
      {showCta && link && (
        <div style={{ marginTop: 40, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <Link href={link.href} legacyBehavior passHref>
            <RetinaCta variant="primary">{link.label}</RetinaCta>
          </Link>
        </div>
      )}
    </section>
  );
}

function ZoneRow({ zone }: { zone: { name: string; function: string } }) {
  return (
    <>
      <div
        style={{
          color: '#1E1E1E',
          fontFamily: HELV,
          fontWeight: 600,
          letterSpacing: '-0.01em',
          fontSize: 16,
          whiteSpace: 'nowrap',
          paddingTop: 2,
        }}
      >
        <span style={{ color: '#0333FF', marginRight: 12 }}>—</span>
        {zone.name}
      </div>
      <div
        style={{
          color: 'rgba(232,243,250,0.78)',
          lineHeight: 1.55,
          fontFamily: HELV,
          fontSize: 15,
        }}
      >
        {zone.function}
      </div>
    </>
  );
}
