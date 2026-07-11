'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function SynergyHubsPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Ecosystem — COHESION Synergy Hubs</p>
        <h1 className="route-title">COHESION SYNERGY HUBS</h1>
        <p className="route-subtitle">
          The R&amp;D incubator and civic center rooted in regenerative futures, upward mobility,
          cultural wellness, applied technology, and private-capital-ready civic deployment.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            COHESION SYNERGY HUBS are not abstract campuses. They are bounded, revenue-aware
            civic infrastructure nodes designed to host wellness, research, workforce development,
            culture, compute, residency, and economic circulation inside one operating platform.
          </p>

          <h2>A civic operating environment you can stand inside.</h2>
          <p>
            Each Hub is designed as a live proof point: a public threshold for trust, a wellness
            field for recovery, a community core for gathering, an edutainment surface for
            learning, an economic interface for incubation, and a mobility backend for compute,
            energy, logistics, and data.
          </p>

          <h2>Hub Zones</h2>

          <h3>01 / Entry Threshold</h3>
          <p>
            Public-facing reception, partner orientation, community intake, WEL activation,
            resource navigation.
          </p>

          <h3>02 / Wellness Field</h3>
          <p>
            Cultural wellness, neural wellness, restorative programs, mental health navigation,
            WEL9-informed resilience pathways.
          </p>

          <h3>03 / Community Core</h3>
          <p>
            Commons, civic gathering, arts therapy, workshops, listening rooms, partner
            activations, public benefit programming.
          </p>

          <h3>04 / Edutainment Surface</h3>
          <p>
            XR learning, simulation, workforce modules, youth incubation, immersive storytelling,
            FACE Market training.
          </p>

          <h3>05 / Economic Interface</h3>
          <p>
            Mentor matching, small business support, startup formation, grant readiness,
            private partner introductions.
          </p>

          <h3>06 / Mobility Back-End</h3>
          <p>
            Edge compute, micro data center logic, EaaS-aligned energy, partner dashboards,
            asset data, ORBITL routing.
          </p>

          <h3>07 / Aura Ceiling</h3>
          <p>
            Rooftop agriculture, SML.PLNT logic, solar integration, food systems, recovery
            garden, future Synergy Pods connector.
          </p>
        </GlassCard>

        <GlassCard>
          <h2>Fragmented markets need integrated civic systems.</h2>
          <p>
            Real estate alone cannot solve civic fragmentation. Technology alone cannot build
            trust. Wellness alone cannot scale without infrastructure. Capital alone can become
            extractive without place-based intelligence. COHESION SYNERGY HUBS join these pieces
            inside one deployable platform.
          </p>

          <h2>Designed to prove the stack before scaling the story.</h2>
          <p>
            The first-build logic is intentionally contained: validate one integrated node,
            produce evidence, deepen partner trust, and let performance unlock the next layer
            of capital and market expansion.
          </p>

          <div className="route-cta-row">
            <Link href="/partnership/" className="route-btn route-btn-primary">
              Discuss a Hub Partnership
            </Link>
            <Link href="/whitepaper/" className="route-btn route-btn-secondary">
              View the Whitepaper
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
