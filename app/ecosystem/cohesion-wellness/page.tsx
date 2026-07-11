'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function CohesionWellnessPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Ecosystem — COHESION Wellness</p>
        <h1 className="route-title">COHESION WELLNESS</h1>
        <p className="route-subtitle">
          Biometric intelligence meets restorative civic care. COHESION WELLNESS integrates
          cultural wellness, neural wellness, public health alignment, restorative environments,
          and WEL9-informed programming into a civic-grade support system.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            Wellness cannot remain a luxury amenity. In communities facing stress, displacement,
            fragmented services, and economic pressure, wellness must become civic infrastructure.
            COHESION WELLNESS is built for that role.
          </p>

          <h2>Wellness Layers</h2>

          <h3>01 / Restoration Pathways</h3>
          <p>
            Somatic recovery, nervous system regulation, meditation, breathwork, sound, light,
            movement, and culturally grounded healing.
          </p>

          <h3>02 / Biometric Awareness</h3>
          <p>
            Wearables, environmental sensing, self-report tools, and privacy-respecting data help
            participants understand recovery, stress, sleep, and readiness.
          </p>

          <h3>03 / WEL9 Programming</h3>
          <p>
            Modules across resilience, financial literacy, leadership, wellness optimization,
            community impact, and workforce development.
          </p>

          <h3>04 / Public Health Alignment</h3>
          <p>
            Resource navigation, referral pathways, community health partnerships, wellness
            screenings, and prevention-centered programming.
          </p>

          <h3>05 / Relief + Stabilization</h3>
          <p>
            Emergency support mapping, safe space activation, crisis referrals, food access,
            housing navigation, and partner coordination.
          </p>
        </GlassCard>

        <GlassCard>
          <div className="route-cta-row">
            <Link href="/partnership/" className="route-btn route-btn-primary">
              Partner in Wellness
            </Link>
            <Link href="/community-asset-map/" className="route-btn route-btn-secondary">
              Map a Wellness Resource
            </Link>
            <Link href="/whitepaper/" className="route-btn route-btn-secondary">
              View WEL9 Framework
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
