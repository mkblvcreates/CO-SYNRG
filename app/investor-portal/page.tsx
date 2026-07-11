/**
 * COHESION SYNERGY v0.19c — Investor Portal (deck grammar layered in)
 *
 * Copy/tone/section beats preserved from prior version. Deck visual
 * grammar added per the Universal External Partner Deck: KPI cards,
 * revenue + NOI bar charts, capital return table, measurable impact
 * grid. All White System (indigo/graphite on white paper).
 */
'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';
import {
  KpiCard,
  KpiGrid,
  BarChart,
  CapitalTable,
  SectionHead,
} from '@/components/spatial/DeckGrammar';

const REVENUE = [
  { label: 'Y1', value: 33 },
  { label: 'Y2', value: 65 },
  { label: 'Y3', value: 101 },
  { label: 'Y4', value: 138 },
  { label: 'Y5', value: 174 },
];

const NOI = [
  { label: 'Y1', value: 19.5 },
  { label: 'Y2', value: 40.5 },
  { label: 'Y3', value: 65.5 },
  { label: 'Y4', value: 90.5 },
  { label: 'Y5', value: 114.5 },
];

const CAPITAL_COLS = [
  { key: 'yr', label: 'Year' },
  { key: 'rev', label: 'Revenue' },
  { key: 'opex', label: 'Op. Expense' },
  { key: 'noi', label: 'NOI' },
  { key: 'repay', label: 'Foundation Repay' },
  { key: 'cash', label: 'Ending Cash' },
];

const CAPITAL_ROWS = [
  { yr: 'Y1', rev: '$33.0M', opex: '$13.5M', noi: '$19.5M', repay: '$4.0M', cash: '$30.5M' },
  { yr: 'Y2', rev: '$65.0M', opex: '$24.5M', noi: '$40.5M', repay: '$6.0M', cash: '$61.0M' },
  { yr: 'Y3', rev: '$101.0M', opex: '$35.5M', noi: '$65.5M', repay: '$10.0M', cash: '$113.5M' },
  { yr: 'Y4', rev: '$138.0M', opex: '$47.5M', noi: '$90.5M', repay: '—', cash: '$202.0M' },
  { yr: 'Y5', rev: '$174.0M', opex: '$59.5M', noi: '$114.5M', repay: '—', cash: '$315.5M' },
];

export default function InvestorPortalPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Private Capital Alignment — Application Required</p>
        <h1 className="route-title">Private capital for regenerative civic infrastructure.</h1>
        <p className="route-subtitle">
          The COHESION Investor Portal gives aligned family offices, impact investors, sponsors,
          philanthropic partners, and strategic capital groups access to curated opportunity
          briefs, asset maps, diligence rooms, and phase-based deployment logic.
        </p>
      </section>

      {/* --- CAPITAL READINESS KPIs (deck page 9) --- */}
      <SectionHead
        eyebrow="Capital Readiness · Phase 0"
        title="Catalytic capital, structured for disciplined deployment."
        body="COHESION is organized to receive catalytic and revolving capital, not to underwrite an unconstrained dream. The following bands reflect the pilot market frame in the Universal Partner Deck."
      />
      <KpiGrid>
        <KpiCard value="$20M" caption="Catalytic Impact" note="Blended catalytic + revolving pool" />
        <KpiCard value="$10M" caption="Operating Credit" note="Sponsored operating line" />
        <KpiCard value="$10M" caption="Revolving Pool" note="Foundation-backed revolving facility" />
        <KpiCard value="5 YR" caption="Pro Forma Horizon" note="Pilot Y1–Y5 modeled" />
      </KpiGrid>

      {/* --- ECONOMIC MODEL — TWO CHARTS SIDE BY SIDE --- */}
      <SectionHead
        eyebrow="Economic Model · Pilot Market"
        title="Revenue and NOI trajectory across the five-year pilot."
        body="Modeled from the pilot market pro forma. Values shown in USD millions and reflect current cost, revenue, and repayment assumptions in the External Partner Deck."
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 16,
          marginTop: 8,
        }}
      >
        <BarChart data={REVENUE} title="Revenue Growth" unit="$M" />
        <BarChart data={NOI} title="Net Operating Income" unit="$M" />
      </div>

      {/* --- CAPITAL RETURN + CASH POSITION TABLE --- */}
      <SectionHead
        eyebrow="Capital Return · Cash Position"
        title="Foundation repayment and ending cash position, Y1 through Y5."
        body="The pilot completes foundation repayment inside the first three years and closes the pro forma horizon with a working capital position sized to seed the next hub."
      />
      <CapitalTable cols={CAPITAL_COLS} rows={CAPITAL_ROWS} />

      {/* --- MEASURABLE IMPACT (deck page 11) --- */}
      <SectionHead
        eyebrow="Measurable Impact · Pilot Targets"
        title="Public-benefit outcomes underwriting the capital thesis."
        body="These are the pilot-level community outcomes the capital is being sized against. Each figure is anchored to a specific spine, framework, or deployable market band."
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 12,
        }}
      >
        <KpiCard value="500+" caption="Residents" note="Wellness + residency pathway" />
        <KpiCard value="250+" caption="Workforce" note="Trained + placed" />
        <KpiCard value="100+" caption="Entrepreneurs" note="Studio + acceleration" />
        <KpiCard value="50+" caption="Jobs Created" note="Direct hub employment" />
        <KpiCard value="75+" caption="Housing Readiness" note="Bridge / prep pathways" />
        <KpiCard value="1,000+" caption="Digital + Wellness" note="Programmed engagements" />
        <KpiCard value="25+" caption="Community Partners" note="Civic + institutional" />
        <KpiCard value="1" caption="Integrated Platform" note="Cross-domain operating layer" />
      </div>

      {/* --- MODULES + ACCESS --- */}
      <section className="route-body" style={{ marginTop: 56 }}>
        <GlassCard>
          <p>
            COHESION is not asking capital to underwrite an unconstrained dream. The platform is
            designed to organize evidence, source files, partner alignment, market readiness, and
            public benefit into a disciplined capital pathway.
          </p>

          <h2>Investor Portal Modules</h2>

          <h3>01 / Executive Overview</h3>
          <p>
            Core thesis, platform architecture, pilot scope, market logic, and use-of-funds
            summary.
          </p>

          <h3>02 / Opportunity Room</h3>
          <p>
            Current phase, project status, target capital band, partner commitments, site
            readiness, and next-step requirements.
          </p>

          <h3>03 / Asset Map Intelligence</h3>
          <p>
            Permissioned view of land, relief needs, wellness assets, capital gaps, and
            deployment opportunities.
          </p>

          <h3>04 / Data Room</h3>
          <p>
            Business plan, whitepaper, partnership framework, source docs, renderings,
            financial model, LOI/POF status, legal drafts, and diligence materials.
          </p>

          <h3>05 / Impact + ESG View</h3>
          <p>
            Community benefit, upward mobility, wellness outcomes, workforce pathways,
            resource gaps addressed, and potential reporting metrics.
          </p>

          <h3>06 / ORBITL Briefing Assistant</h3>
          <p>
            Ask questions against the COHESION knowledge base and generate partner-specific
            briefs, risk notes, diligence checklists, and summary memos.
          </p>
        </GlassCard>

        <GlassCard>
          <p style={{ fontSize: '13px', color: 'var(--ash)', lineHeight: '1.6' }}>
            This portal is for private informational review by aligned partners only. No content
            should be interpreted as a securities offering, investment advice, legal advice, or
            guaranteed outcome. All opportunities require definitive documentation, legal review,
            financial review, and appropriate partner approvals.
          </p>

          <div className="route-cta-row" style={{ marginTop: 20 }}>
            <Link href="/join/" className="route-btn route-btn-primary">
              Request Access
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Submit Investor Profile
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Schedule Private Briefing
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
