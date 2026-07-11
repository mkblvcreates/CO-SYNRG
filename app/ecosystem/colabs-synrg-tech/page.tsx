'use client';

import { AppLink as Link } from '@/lib/app-link';
import { GlassCard } from '@/components/spatial/GlassCard';

export default function ColabsSynrgTechPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Ecosystem — CO-LABS© / SYNRG© R&amp;D Tech</p>
        <h1 className="route-title">CO-LABS© SYNRG© R&amp;D TECH</h1>
        <p className="route-subtitle">
          A spatial operating network for real teams. CO-LABS© SYNRG© R&amp;D TECH turns civic
          innovation work into a shared dashboard: projects, maps, tasks, documents, funding gaps,
          partner roles, field evidence, and ORBITL-guided intelligence.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <p>
            The future of civic innovation requires more than meetings and PDFs. It requires a
            living operational layer where community partners, funders, developers, public health
            leaders, designers, researchers, and cultural teams can see the same truth at the
            same time.
          </p>

          <h2>Core Capabilities</h2>

          <h3>01 / Unified Project Hub</h3>
          <p>
            Budgets, milestones, documents, permits, partner roles, task status, and evidence
            trails remain synchronized across teams.
          </p>

          <h3>02 / Community Asset Mapping</h3>
          <p>
            Plot civic resources, wellness providers, food systems, landbank parcels, relief
            vendors, cultural anchors, and deployable market opportunities in one map interface.
          </p>

          <h3>03 / Capital Alignment View</h3>
          <p>
            Translate gaps into capital pathways: grant targets, sponsor opportunities, lender
            requirements, philanthropic matches, and family office diligence needs.
          </p>

          <h3>04 / Immersive Storytelling</h3>
          <p>
            Upload renderings, 3D models, site visuals, public impact stories, and
            investor-ready snapshots to help stakeholders understand what is being built.
          </p>

          <h3>05 / Field Collaboration</h3>
          <p>
            Collect photos, site notes, partner updates, outreach logs, community feedback, and
            post-activation reports from mobile devices.
          </p>

          <h3>06 / ORBITL Routing</h3>
          <p>
            Use a multi-agent assistant to summarize source files, draft proposals, identify
            risk, produce partner briefs, and maintain operating discipline.
          </p>
        </GlassCard>

        <GlassCard>
          <h2>Built for</h2>
          <ul>
            <li>Civic innovation teams</li>
            <li>Community organizations</li>
            <li>Public health partners</li>
            <li>Impact investors</li>
            <li>Family offices</li>
            <li>Developers and land stewards</li>
            <li>Relief coordinators</li>
            <li>Cultural market operators</li>
            <li>Youth and workforce programs</li>
            <li>Energy and compute partners</li>
          </ul>

          <div className="route-cta-row">
            <Link href="/partnership/" className="route-btn route-btn-primary">
              Request Dashboard Access
            </Link>
            <Link href="/community-asset-map/" className="route-btn route-btn-secondary">
              Map a Market
            </Link>
            <Link href="/join/" className="route-btn route-btn-secondary">
              Start a Technical Conversation
            </Link>
          </div>
        </GlassCard>
      </section>
    </main>
  );
}
