'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function SynergyPodsPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Ecosystem — Synergy Pods — Initializing</p>
        <h1 className="route-title">SYNERGY PODS — INITIALIZING</h1>
        <p className="route-subtitle">
          A future modular onramp for deployable housing, civic wellness, relief activation,
          creator residency, and market-based recovery infrastructure.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Synergy Pods represent the next modular layer of the ecosystem. The public experience
            should feel like a system loading: blurred, premium, restrained, and real enough to
            invite alignment without overstating readiness.
          </p>

          <h2>Pod Types</h2>

          <h3>01 / Wellness Pod</h3>
          <p>
            Restorative micro-environment for recovery, intake, mental wellness navigation, and
            biometric self-awareness.
          </p>

          <h3>02 / Relief Pod</h3>
          <p>
            Rapid-response support unit for food, water, connectivity, charging, information,
            and partner coordination.
          </p>

          <h3>03 / Residency Pod</h3>
          <p>
            Future modular dwelling or temporary stay model connected to Synergy Living and
            workforce support.
          </p>

          <h3>04 / Market Pod</h3>
          <p>
            FACE Market vendor, product, creator, or sponsor activation unit.
          </p>

          <h3>05 / Data + Command Pod</h3>
          <p>
            Mobile operations, mapping, check-in, survey, field evidence, and ORBITL dashboard
            access.
          </p>
        </GlassCard>

        <GlassCard>
          <p style={{ fontSize: '14px', color: 'rgba(232,243,250,0.55)', fontStyle: 'italic' }}>
            Synergy Pods are shown as future deployment concepts and partner-alignment vehicles.
            Availability, specifications, financing, permitting, and deployment timing are subject
            to development, engineering, legal, and capital review.
          </p>

          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Register Early Interest
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              Become a Pod Partner
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Join the Development List
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
