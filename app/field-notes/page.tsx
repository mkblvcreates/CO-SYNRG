'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

const FIELD_NOTE_CATEGORIES = [
  { label: 'Platform Updates', description: 'Architecture decisions, system releases, and platform milestones.' },
  { label: 'Market Readiness', description: 'Deployable market intelligence, 2026 corridor readiness, and regional opportunity scans.' },
  { label: 'Civic Wellness', description: 'Public health alignments, wellness programming progress, and WEL9 framework updates.' },
  { label: 'Capital Notes', description: 'Funding pathway intelligence, diligence updates, and investor alignment dispatches.' },
  { label: 'FACE Market Dispatches', description: 'Vendor spotlights, cultural activation recaps, and marketplace development news.' },
  { label: 'WEL9 Learning', description: 'Curriculum development, module releases, and cohort outcomes.' },
  { label: 'Landbank + Relief', description: 'Site submissions, relief resource updates, and landbank coordination progress.' },
  { label: 'World Cup 2026 Readiness', description: 'Host-city corridor planning, sponsor alignment, and deployment sequencing.' },
  { label: 'R&D + ORBITL Notes', description: 'Agent stack progress, dashboard development, and applied research outputs.' },
  { label: 'Partner Spotlights', description: 'Featured partners, community contributors, and ecosystem builders.' },
];

export default function FieldNotesPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">COHESION SYNERGY — Field Notes</p>
        <h1 className="route-title">Signals from the build.</h1>
        <p className="route-subtitle">
          Field notes, partner updates, market research, civic briefs, resource map releases,
          whitepaper excerpts, pilot dispatches, and public-facing ecosystem stories.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <h2>Content Categories</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginTop: '16px' }}>
            {FIELD_NOTE_CATEGORIES.map((cat) => (
              <div
                key={cat.label}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  borderRadius: '12px',
                  padding: '20px',
                }}
              >
                <p style={{ fontWeight: 600, color: '#cfe8ff', marginBottom: '8px', fontSize: '15px' }}>
                  {cat.label}
                </p>
                <p style={{ fontSize: '14px', color: 'rgba(232,243,250,0.65)', lineHeight: '1.55', marginBottom: 0 }}>
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="route-cta-row">
            <Link href="/join/" className="route-btn route-btn-primary">
              Submit a Partner Update
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Join the Mailing List
            </Link>
            <Link href="/partnership/" className="route-btn route-btn-secondary">
              Explore the Ecosystem
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
