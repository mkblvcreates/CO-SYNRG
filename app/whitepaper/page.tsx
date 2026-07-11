'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function WhitepaperPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">WEL + COHESION Platform Thesis</p>
        <h1 className="route-title">A living civic infrastructure platform for regenerative markets.</h1>
        <p className="route-subtitle">
          WEL + COHESION unites wellness, culture, compute, housing, land, relief, workforce,
          capital, and collaborative intelligence into a deployable model for New Urban markets
          and global restoration.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            COHESION is more than a development concept. It is a platform for operating the next
            generation of civic infrastructure: regenerative, inclusive, culturally grounded,
            capital-aware, and built to move from source truth to deployment.
          </p>

          <h2>Building collaboration communities can stand inside.</h2>
          <p>
            COHESION exists to make the shift from fragmented development to integrated civic
            systems tangible. Through Synergy Hubs, WEL Stations, CO-LABS©, SYNRG© R&amp;D TECH,
            COHESION Wellness, Synergy Living, FACE Market©, community asset mapping, and
            ORBITL-assisted intelligence, the platform helps partners build systems that restore
            people, place, and possibility together.
          </p>

          <h2>Platform Outcomes</h2>
          <ul>
            <li>Regenerative civic infrastructure</li>
            <li>Human-centered technology</li>
            <li>Cultural wellness and public health alignment</li>
            <li>Family-office-ready capital pathways</li>
            <li>Community asset visibility</li>
            <li>Landbank and relief intelligence</li>
            <li>Deployable market coordination</li>
            <li>Upward mobility systems</li>
          </ul>

          <h2>Guiding Principles</h2>

          <h3>01 / Regenerative Economics</h3>
          <p>Economic systems should restore capacity, not simply extract returns.</p>

          <h3>02 / Restorative Synergy</h3>
          <p>
            The best civic outcomes happen when wellness, culture, capital, technology, and land
            are coordinated.
          </p>

          <h3>03 / Transparency + Trust</h3>
          <p>
            Partners need clear documentation, visible metrics, defined roles, and
            source-grounded reporting.
          </p>

          <h3>04 / Innovation with Purpose</h3>
          <p>
            Technology must prove civic usefulness, human benefit, deployment logic, and
            cost-aware viability.
          </p>

          <h3>05 / Cultural Grounding</h3>
          <p>
            Communities are not markets to be mined. They are living systems with memory,
            leadership, rhythm, and intelligence.
          </p>

          <h3>06 / Continuous Learning</h3>
          <p>
            Every pilot should return evidence into the knowledge base so the next deployment
            is stronger.
          </p>
        </GlassCard>

        <GlassCard>
          <h2>Operational Blueprint</h2>

          <h3>Layer 01 — Vision Layer</h3>
          <p>
            Defines the mission, ethics, narrative, public benefit, and regenerative market
            thesis.
          </p>

          <h3>Layer 02 — Civic Layer</h3>
          <p>
            Aligns municipalities, public health partners, foundations, community groups, and
            service providers.
          </p>

          <h3>Layer 03 — Capital Layer</h3>
          <p>
            Structures private-capital readiness, partner decks, diligence rooms, impact logic,
            and funding pathway intelligence.
          </p>

          <h3>Layer 04 — Digital Layer</h3>
          <p>
            Houses the COHESION dashboard, ORBITL agents, source files, map layers, evidence
            trails, and partner portals.
          </p>

          <h3>Layer 05 — Launch Layer</h3>
          <p>
            Activates Synergy Hubs, WEL Stations, FACE Markets, relief directories, landbank
            pilots, and deployable pods.
          </p>

          <h3>Layer 06 — Knowledge Layer</h3>
          <p>
            Captures lessons, case studies, reports, partner outcomes, and frameworks for
            replication.
          </p>

          <h2>Launch Cohort Categories</h2>
          <ul>
            <li>Infrastructure + Energy Partners</li>
            <li>Housing + Landbank Partners</li>
            <li>Wellness + Public Health Partners</li>
            <li>R&amp;D + Technology Partners</li>
            <li>Cultural + FACE Market Partners</li>
            <li>Capital + Family Office Partners</li>
            <li>Civic + Foundation Partners</li>
            <li>Relief + Resilience Partners</li>
          </ul>

          <p>
            The COHESION whitepaper is an invitation to build with discipline: map the resources,
            identify the gaps, align the partners, protect the community, and move from vision
            into deployable civic infrastructure.
          </p>

          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Download Whitepaper
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              Apply for Partnership
            </Link>
            <Link href="/investor-portal/" className="route-btn route-btn-secondary">
              Enter Investor Portal
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
