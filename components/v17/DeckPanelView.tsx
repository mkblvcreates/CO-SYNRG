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
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DeckPanel, DeckStat } from '@/lib/v17/deck';
import { SpatialCard, ChromeHeading, TaxonomyStrip } from './SpatialCard';

const HELV = '"Helvetica Neue", HelveticaNeue, Helvetica, Inter, Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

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
              color: 'rgba(30,30,30,0.55)',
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

      {/* Stats row (Capital Spine) — retina-scale numerals. Stats carrying
          a `detail` (e.g. the $350M catalytic impact reference) render as
          click-to-expand disclosures instead of bare numbers. */}
      {panel.stats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact
              ? 'repeat(2, 1fr)'
              : 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: compact ? 14 : 20,
            marginBottom: compact ? 26 : 52,
            alignItems: 'start',
          }}
        >
          {panel.stats.map((s, i) => (
            <StatCard key={s.label} stat={s} delay={i * 0.05} compact={compact} />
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
          {!compact && (
            // Operating-callout level diagram from the Universal Partner
            // Deck (proof architecture page) — physical floor orientation
            // (L4-L1 program / B1-B2 service + compute) to complement the
            // functional zone table below.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/operating-callouts-micro-campus.jpg"
              alt="Micro-campus level orientation diagram — L4 innovation residency, L3 R&D and Co-Labs, L2 WEL Station XR and spatial hub, L1 WEL entry and Cohesion space, B1 service and parking, B2 deep lab and micro data center"
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: 16,
                border: '1px solid rgba(43,43,43,0.10)',
                marginTop: 8,
                marginBottom: 28,
                display: 'block',
              }}
            />
          )}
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

    </section>
  );
}

function StatCard({
  stat,
  delay,
  compact,
}: {
  stat: DeckStat;
  delay: number;
  compact: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const expandable = Boolean(stat.detail);

  return (
    <SpatialCard
      variant="tile"
      delay={delay}
      onClick={expandable ? () => setExpanded((v) => !v) : undefined}
      body={
        <div style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <div
              style={{
                fontFamily: HELV,
                fontSize: compact ? 32 : 'clamp(36px, 4vw, 52px)',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                background: 'linear-gradient(180deg, #1E1E1E 0%, #2B2B2B 55%, #0333FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                lineHeight: 1,
                marginBottom: 12,
              }}
            >
              {stat.amount}
            </div>
            {expandable && (
              <span
                aria-hidden
                style={{
                  flexShrink: 0,
                  marginTop: 8,
                  color: '#0333FF',
                  fontSize: 14,
                  transform: expanded ? 'rotate(180deg)' : 'none',
                  transition: 'transform 220ms ease',
                }}
              >
                ▾
              </span>
            )}
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 10,
              letterSpacing: '0.22em',
              color: 'rgba(30,30,30,0.55)',
              textTransform: 'uppercase',
            }}
          >
            {stat.label}
          </div>
          <AnimatePresence initial={false}>
            {expandable && expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <p
                  style={{
                    margin: 0,
                    paddingTop: 16,
                    borderTop: '1px solid rgba(43,43,43,0.12)',
                    fontFamily: HELV,
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: 'rgba(30,30,30,0.72)',
                    fontWeight: 400,
                  }}
                >
                  {stat.detail}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      }
    />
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
          color: 'rgba(30,30,30,0.78)',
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
