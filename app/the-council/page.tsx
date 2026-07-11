'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function TheCouncilPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">COHESION SYNERGY — The Council</p>
        <h1 className="route-title">The stewards behind the system.</h1>
        <p className="route-subtitle">
          COHESION is guided by a multi-disciplinary council of builders, capital strategists,
          civic partners, wellness leaders, technologists, cultural operators, and institutional
          advisors.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            The platform requires more than inspiration. It requires governance, operational
            discipline, technical review, capital intelligence, public trust, and cultural
            coherence. The Council exists to protect that alignment.
          </p>

          <h2>Council Categories</h2>

          <h3>Founding Stewardship</h3>
          <p>
            Vision, ecosystem architecture, narrative integrity, strategic partnerships, and
            platform coherence.
          </p>

          <h3>Capital + Family Office Circle</h3>
          <p>
            Capital strategy, underwriting narrative, investor relations, diligence readiness,
            SPV logic, and funding pathways.
          </p>

          <h3>Civic + Public Health Advisory</h3>
          <p>
            Public health alignment, relief coordination, continuum-of-care logic, wellness
            ethics, and community benefit.
          </p>

          <h3>R&amp;D + Technology Council</h3>
          <p>
            ORBITL, AI orchestration, dashboard architecture, spatial mapping, data systems,
            and applied technology evaluation.
          </p>

          <h3>Housing + Landbank Council</h3>
          <p>
            Site control, adaptive reuse, modular housing, landbank pathways, relief deployment,
            and development feasibility.
          </p>

          <h3>FACE Market + Cultural Council</h3>
          <p>
            Cultural economy, youth incubation, creator development, edutainment, brand
            activation, and marketplace design.
          </p>

          <h3>Energy + Compute Council</h3>
          <p>
            Micro data center logic, EaaS alignment, energy resilience, infrastructure demand,
            and technology deployment.
          </p>
        </GlassCard>

        <GlassCard>
          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Nominate an Advisor
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Request Council Review
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              View Partnership Framework
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
