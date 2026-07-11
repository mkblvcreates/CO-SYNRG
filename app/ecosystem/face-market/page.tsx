'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function FaceMarketPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Ecosystem — FACE Market©</p>
        <h1 className="route-title">FACE Market©</h1>
        <p className="route-subtitle">
          The New Urban marketplace for cultural circulation. FACE Market© brings Fashion, Arts,
          Culture, Entertainment, education, gaming, apparel, technology, and creator economies
          into the COHESION civic infrastructure layer.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Culture is not a side activation. Culture is how trust moves. FACE Market© gives
            creators, vendors, youth teams, sponsors, and local entrepreneurs a platform for
            economic circulation that connects to wellness, workforce, tourism, relief, and
            civic storytelling.
          </p>

          <h2>Market Functions</h2>
          <ul>
            <li>Local vendor directory</li>
            <li>Creator and artist registry</li>
            <li>Sponsor-ready activation marketplace</li>
            <li>Youth incubation showcases</li>
            <li>Edutainment programming</li>
            <li>Brand and product testing</li>
            <li>Cultural tourism circuits</li>
            <li>Community rewards and participation tracking</li>
            <li>Retail pop-up and modular market planning</li>
          </ul>
        </GlassCard>

        <GlassCard>
          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Join FACE Market
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              Sponsor a Market Activation
            </Link>
            <Link href="/community-asset-map/" className="route-btn route-btn-secondary">
              Map a Cultural Asset
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
