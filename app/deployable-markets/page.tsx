'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function DeployableMarketsPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Platform — Deployable Markets</p>
        <h1 className="route-title">From major-event visibility to permanent civic infrastructure.</h1>
        <p className="route-subtitle">
          COHESION uses the 2026 World Cup host-city framework as a deployment lens for civic
          wellness, relief readiness, cultural markets, small business support, landbank
          activation, and long-term upward mobility.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Major events reveal what cities already carry: tourism pressure, mobility needs,
            vendor demand, public safety questions, small business opportunity, wellness strain,
            and community visibility. COHESION turns that pressure into a framework for permanent
            civic value.
          </p>

          <h2>Market Priority Types</h2>

          <h3>01 / Host-City Markets</h3>
          <p>Cities directly hosting World Cup activity.</p>

          <h3>02 / Host-Adjacent Markets</h3>
          <p>
            Regional markets positioned for tourism, logistics, vendor activation, and relief
            support.
          </p>

          <h3>03 / New Urban Pilot Markets</h3>
          <p>
            Cities with infrastructure gaps, cultural depth, opportunity-zone logic,
            health-system adjacency, landbank opportunity, and workforce development need.
          </p>

          <h3>04 / International Bridge Markets</h3>
          <p>
            Africa and global development markets aligned with restoration, renewable
            infrastructure, water prosperity, cultural wellness, and regenerative economics.
          </p>
        </GlassCard>

        <GlassCard>
          <h2>Featured Deployment Stack</h2>
          <ul>
            <li>WEL Station pop-up</li>
            <li>FACE Market cultural activation</li>
            <li>Asset map launch</li>
            <li>Relief resource directory</li>
            <li>Wellness / recovery pod</li>
            <li>Vendor and workforce onboarding</li>
            <li>Investor and sponsor landing page</li>
            <li>Post-event legacy report</li>
          </ul>

          <h2>Featured Priority Node</h2>
          <p>
            <strong>Wichita / Kansas City corridor</strong> — The pilot corridor connects
            Wichita's civic R&amp;D and micro-campus logic with Kansas City's World Cup
            visibility, regional mobility, logistics, and sponsor pathways.
          </p>

          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Nominate a Market
            </Link>
            <Link href="/community-asset-map/" className="route-btn route-btn-secondary">
              Open Market Readiness Dashboard
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              Partner on 2026 Deployment
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
