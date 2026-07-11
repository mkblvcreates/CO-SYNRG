'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function CommunityAssetMapPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Platform — Community Asset Map</p>
        <h1 className="route-title">Map what exists. Reveal what is missing. Align what can help.</h1>
        <p className="route-subtitle">
          The COHESION Community Asset Map is a live public directory for civic wellness, relief,
          upward mobility, cultural resources, landbank opportunities, and deployable market
          readiness.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Communities do not lack intelligence. They often lack visibility. The Asset Map brings
            existing resources, trusted anchors, unmet needs, and opportunity zones into one
            searchable interface so partners can coordinate with more clarity.
          </p>

          <h2>Public Map Layers</h2>
          <ul>
            <li>Wellness resources</li>
            <li>Mental health and crisis support</li>
            <li>Food and agriculture assets</li>
            <li>Housing support and shelters</li>
            <li>Landbank sites and adaptive reuse opportunities</li>
            <li>Workforce and training providers</li>
            <li>Youth programs and schools</li>
            <li>Faith and cultural anchors</li>
            <li>Small business and vendor resources</li>
            <li>Relief vendors and emergency support</li>
            <li>Transit, mobility, and event corridors</li>
            <li>FACE Market cultural assets</li>
            <li>WEL Station pilot opportunities</li>
          </ul>

          <h2>Private Map Layers</h2>
          <ul>
            <li>Capital gap analysis</li>
            <li>Site readiness scoring</li>
            <li>Partner relationship status</li>
            <li>Diligence file links</li>
            <li>Funding source match</li>
            <li>Owner/contact status</li>
            <li>Risk flags</li>
            <li>Community benefit score</li>
            <li>Deployment priority</li>
            <li>World Cup 2026 adjacency</li>
          </ul>
        </GlassCard>

        <GlassCard>
          <h2>Who uses the map</h2>

          <h3>Public Visitor</h3>
          <p>Finds resources, events, services, and community assets.</p>

          <h3>Community Partner</h3>
          <p>Adds verified resources, updates availability, submits needs, and requests support.</p>

          <h3>Civic / Foundation Partner</h3>
          <p>Reviews resource gaps, coalition needs, and program readiness.</p>

          <h3>Private Investor / Family Office</h3>
          <p>
            Reviews anonymized or permissioned opportunity intelligence, site readiness, capital
            gaps, and impact pathways.
          </p>

          <h3>COHESION Operator</h3>
          <p>
            Maintains data integrity, source records, partner workflows, and ORBITL-generated
            reports.
          </p>

          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Open Public Directory
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Submit a Resource
            </Link>
            <Link href="/investor-portal/" className="route-btn route-btn-secondary">
              Request Private Map Access
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
