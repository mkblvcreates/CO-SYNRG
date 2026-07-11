'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function LandbankReliefDirectoryPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Platform — Landbank + Relief Directory</p>
        <h1 className="route-title">A deployable database for land, relief, restoration, and capital alignment.</h1>
        <p className="route-subtitle">
          The Landbank + Relief Directory connects sites, needs, partners, mobile assets,
          emergency resources, and private-capital pathways into one readiness tool.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Relief and redevelopment are usually separated. COHESION treats them as connected
            systems. A vacant parcel, a food access gap, a displaced family, a mobile wellness
            unit, a cultural marketplace, and a private capital pathway may all belong to the
            same civic solution.
          </p>

          <h2>Database Objects</h2>

          <h3>Land Parcel</h3>
          <ul>
            <li>Address</li>
            <li>Owner / controlling entity</li>
            <li>Parcel ID</li>
            <li>Zoning</li>
            <li>Size</li>
            <li>Utilities</li>
            <li>Environmental notes</li>
            <li>Flood / hazard status</li>
            <li>Transit proximity</li>
            <li>Health / school / clinic adjacency</li>
            <li>Potential use</li>
            <li>Readiness score</li>
            <li>Community benefit score</li>
          </ul>

          <h3>Relief Need</h3>
          <ul>
            <li>Category</li>
            <li>Population served</li>
            <li>Urgency</li>
            <li>Location</li>
            <li>Required partners</li>
            <li>Required funding</li>
            <li>Time sensitivity</li>
            <li>Verified source</li>
          </ul>
        </GlassCard>

        <GlassCard>
          <h3>Deployment Asset</h3>
          <ul>
            <li>Pod</li>
            <li>Vehicle</li>
            <li>Vendor</li>
            <li>Service provider</li>
            <li>Mobile clinic</li>
            <li>Food support</li>
            <li>Charging / connectivity</li>
            <li>Security / logistics</li>
            <li>Wellness team</li>
          </ul>

          <h3>Capital Pathway</h3>
          <ul>
            <li>Grant</li>
            <li>Sponsor</li>
            <li>PRI</li>
            <li>Program-related investment</li>
            <li>CDFI</li>
            <li>Family office</li>
            <li>Philanthropy</li>
            <li>Public-private partnership</li>
            <li>Tax credit pathway</li>
            <li>Impact fund</li>
          </ul>

          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Submit a Site
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Submit a Relief Resource
            </Link>
            <Link href="/investor-portal/" className="route-btn route-btn-secondary">
              Request Capital Alignment Review
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
