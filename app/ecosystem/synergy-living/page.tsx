'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function SynergyLivingPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Ecosystem — Synergy Living + Collaborative AI</p>
        <h1 className="route-title">Synergy Living + Collaborative AI</h1>
        <p className="route-subtitle">
          Living systems for restoration, workforce, and shared intelligence. Synergy Living
          connects housing, recovery, workforce pathways, co-living, AI-assisted support, and
          future modular pods into a dignity-centered ecosystem.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Synergy Living is the residential and human development layer of COHESION. It is not
            luxury as isolation. It is living infrastructure for restoration, belonging,
            skill-building, creative production, and upward mobility.
          </p>

          <h2>Core Areas</h2>

          <h3>01 / Innovation Residency</h3>
          <p>
            Short-term and long-term residency models for fellows, founders, artists, researchers,
            operators, and civic builders.
          </p>

          <h3>02 / Continuum-of-Care Housing Logic</h3>
          <p>
            Navigation from stabilization to readiness to participation, with partners supporting
            mental health, income, financial literacy, and personal agency.
          </p>

          <h3>03 / Collaborative AI Support</h3>
          <p>
            AI-assisted resource navigation, habit support, project coordination, document help,
            learning pathways, and team synchronization.
          </p>

          <h3>04 / Shared Civic Amenities</h3>
          <p>
            Commons, gardens, wellness rooms, maker areas, training spaces, quiet work zones,
            and FACE Market surfaces.
          </p>

          <h3>05 / Synergy Pods — Initializing</h3>
          <p>
            Future modular onramps for housing, relief, wellness activation, and rapid market
            deployment. Shown visually as loading, not overpromised inventory.
          </p>
        </GlassCard>

        <GlassCard>
          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Register Residency Interest
            </Link>
            <Link href="/ecosystem/synergy-pods/" className="route-btn route-btn-secondary">
              Explore Synergy Pods
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              Connect Housing Partner
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
