'use client';

import dynamic from 'next/dynamic';
import styles from './EcosystemTeamGrid.module.css';
import { BionicText } from '@/components/limbic/BionicText';

/**
 * EcosystemTeamGrid — Section 14 "Meet Our Ecosystem".
 *
 * Each advisor renders as a frosted card with an embodied WebGL particle
 * orb — a breathing/pulsating cluster tinted to their domain. 2-column
 * grid gives every advisor enough space to read as a market leader: no
 * bio truncation, larger orb, generous padding, icon chips that anchor
 * the domain visually.
 *
 * Tints (per Governance Charter, lines 319–431):
 *   Curtis Whitten        graphite     #7B8EA6
 *   Joshua Mosshart       amber        #F2B45A
 *   Nigel Johnson         earth        #A98463
 *   Natanya Wachtel       lavender     #C3B6F0
 *   Damu Winston          chrome       #E8E8EC
 *   Helmar Grabner        indigo       #5A6CC8
 *   Anthony Will          blue         #76B5D8
 *   Cory Warfield         coral        #F2876A
 *   James Googe           magenta      #D45BB4
 *   Max Rosen             quicksilver  #C0C8D6
 */

const ParticleOrbCard = dynamic(
  () => import('@/components/three/ParticleOrbCard').then((m) => m.ParticleOrbCard),
  { ssr: false, loading: () => <div style={{ width: 156, height: 156 }} /> },
);

interface Advisor {
  name: string;
  domain: string;
  bio: string;
  fit: string;
  tint: string;
  icons: Array<{ label: string; svg: 'shield' | 'bolt' | 'home' | 'brain' | 'coin' | 'book' | 'chip' | 'spark' | 'globe' | 'wave' }>;
}

const ADVISORS: Advisor[] = [
  {
    name: 'Curtis Whitten',
    domain: 'Private sector security · Government contracting ally',
    bio: 'President, Vend Tech Enterprises. High-clearance and public-sector security knowledge across Zone 6 contracting context.',
    fit: 'Ethics, Governance, Risk & Ecosystem Security',
    tint: '#7B8EA6',
    icons: [{ label: 'Governance', svg: 'shield' }, { label: 'Risk', svg: 'shield' }],
  },
  {
    name: 'Joshua D. Mosshart, MSMF',
    domain: 'Energy · Infrastructure · Scale architecture',
    bio: 'Cofounder, Zenthium.ai; co-chair, Malia Ventures; President, Energy Development Partners. Composable infrastructure and deployment sequencing.',
    fit: 'Compute, Energy & Infrastructure · Capital',
    tint: '#F2B45A',
    icons: [{ label: 'Energy', svg: 'bolt' }, { label: 'Infrastructure', svg: 'chip' }],
  },
  {
    name: 'Nigel Johnson, MBA',
    domain: 'Real estate · Housing strategy',
    bio: 'Generational real estate investor and educator with board-level housing and HUD-adjacent perspective.',
    fit: 'Real Estate, Housing & Built Environment',
    tint: '#A98463',
    icons: [{ label: 'Housing', svg: 'home' }, { label: 'Real Estate', svg: 'home' }],
  },
  {
    name: 'Dr. Natanya Wachtel',
    domain: 'Behavioral science · Wellness strategy · Media · AI-health integration',
    bio: 'Princeton neuroscience background; founder of New Solutions Network. Human performance, behavior change, wellness systems, and narrative intelligence.',
    fit: 'Health, Science & Human Performance',
    tint: '#C3B6F0',
    icons: [{ label: 'Wellness', svg: 'brain' }, { label: 'Behavioral', svg: 'wave' }],
  },
  {
    name: 'Damu Winston, MBA, PMP',
    domain: 'Capital markets · Tokenization · Enterprise partnership',
    bio: 'Investor and boardroom advisor with tokenization, AI, enterprise partnerships, and digital-asset orientation. A bridge between strategic capital and emerging infrastructure layers.',
    fit: 'Capital, Regenerative Economics & Tokenization',
    tint: '#E8E8EC',
    icons: [{ label: 'Capital', svg: 'coin' }, { label: 'Tokenization', svg: 'spark' }],
  },
  {
    name: 'Prof. Dr. Helmar Grabner, MBA',
    domain: 'Higher education · Licensing · Accreditation',
    bio: 'Director of Global Humanistic University with licensing and awarding-power context relevant to certification, higher education, and international academic pathways.',
    fit: 'Education, Licensing & Certification',
    tint: '#5A6CC8',
    icons: [{ label: 'Education', svg: 'book' }, { label: 'Licensing', svg: 'globe' }],
  },
  {
    name: 'Dr. Anthony Will, PhD',
    domain: 'Engineering · Simulation · Vehicle systems',
    bio: 'Senior engineer and educator with patents and deep expertise in vehicle modeling, HWIL, propulsion systems, dynamics, validation, and advanced electric-motion control.',
    fit: 'Compute, Energy & Infrastructure · R&D',
    tint: '#76B5D8',
    icons: [{ label: 'Engineering', svg: 'chip' }, { label: 'Simulation', svg: 'spark' }],
  },
  {
    name: 'Cory Warfield',
    domain: 'Tech-for-good growth · Coaching · UBI-adjacent thinking',
    bio: 'Growth, influence, and editorial positioning across tech-for-good, founder support, and future-of-work / future-of-economics conversation spaces.',
    fit: 'FACE Market Development · Capital & Narrative',
    tint: '#F2876A',
    icons: [{ label: 'Growth', svg: 'spark' }, { label: 'Tech-for-good', svg: 'globe' }],
  },
  {
    name: 'James Googe',
    domain: 'Brand strategy · Experiential marketing',
    bio: 'Senior marketer with 20+ years of national branding experience across major consumer brands, plus culturally rooted activation design.',
    fit: 'FACE Market Development · Culture & Partnerships',
    tint: '#D45BB4',
    icons: [{ label: 'Brand', svg: 'spark' }, { label: 'Culture', svg: 'wave' }],
  },
  {
    name: 'Max Rosen',
    domain: 'Payments · Family-office network access',
    bio: 'Founder of Vantack. Stablecoin payment infrastructure, digital-asset payment infrastructure, family-office network access, distribution, PR, and growth infrastructure.',
    fit: 'Capital, Regenerative Economics & Tokenization · FACE Market Development',
    tint: '#C0C8D6',
    icons: [{ label: 'Payments', svg: 'coin' }, { label: 'Network', svg: 'globe' }],
  },
];

const GOVERNANCE_TIERS = [
  { label: 'Founders / Board', copy: 'Strategic control. Mission integrity. Capital architecture. Ecosystem coherence.' },
  { label: 'Inner Circle Council', copy: 'Sector stewards across capital, wellness, infrastructure, real estate, and culture.' },
  { label: 'Executive Advisory Board', copy: 'Active advisors across governance, energy, real estate, behavioral science, capital, education, R&D, and brand.' },
  { label: 'Operating Leadership', copy: 'Day-to-day delivery: partnership office, hub operators, ORBITL operations, FACE Market activation.' },
];

/** Inline SVG icon set — kept minimal & monochrome so the chips read as visual anchors, not decoration. */
function Icon({ kind }: { kind: Advisor['icons'][number]['svg'] }) {
  switch (kind) {
    case 'shield':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/></svg>);
    case 'bolt':
      return (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>);
    case 'home':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 11l9-8 9 8v10a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1V11z"/></svg>);
    case 'brain':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 4a3 3 0 00-3 3v1a3 3 0 00-2 3v2a3 3 0 002 3v1a3 3 0 003 3M15 4a3 3 0 013 3v1a3 3 0 012 3v2a3 3 0 01-2 3v1a3 3 0 01-3 3M12 4v16"/></svg>);
    case 'coin':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M9 9h5a2 2 0 010 4H9m0-4v8m0-4h4a2 2 0 010 4H9"/></svg>);
    case 'book':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h11a3 3 0 013 3v14H7a3 3 0 01-3-3V4z"/><path d="M18 7v14"/></svg>);
    case 'chip':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>);
    case 'spark':
      return (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>);
    case 'globe':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></svg>);
    case 'wave':
      return (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/></svg>);
  }
}

export function EcosystemTeamGrid() {
  return (
    <div className={styles.gridWrap}>
      <div className={styles.grid}>
        {ADVISORS.map((a, i) => (
          <AdvisorCard key={a.name} advisor={a} index={i} />
        ))}
      </div>

      <div className={styles.governanceWrap}>
        <div className={styles.governanceEyebrow}>GOVERNANCE STRUCTURE</div>
        <div className={styles.governanceGrid}>
          {GOVERNANCE_TIERS.map((t) => (
            <div key={t.label} className={styles.governanceCard}>
              <h4>{t.label}</h4>
              <p>{t.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdvisorCard({ advisor, index }: { advisor: Advisor; index: number }) {
  // Stagger breath periods so the grid breathes asynchronously
  const breathPeriod = 5.2 + (index % 5) * 0.45;
  const spinPeriod = 18 + (index % 4) * 6;

  return (
    <article className={styles.card}>
      <div className={styles.orbWrap}>
        <ParticleOrbCard
          tint={advisor.tint}
          size={156}
          breathPeriod={breathPeriod}
          spinPeriod={spinPeriod}
          intensity={1.0}
          label={`${advisor.name} energy orb`}
        />
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>
          <BionicText boost={0.22}>{advisor.name}</BionicText>
        </h3>
        <p className={styles.domain}>{advisor.domain}</p>
        <div className={styles.iconRow}>
          {advisor.icons.map((ic) => (
            <span key={ic.label} className={styles.iconChip}>
              <Icon kind={ic.svg} />
              {ic.label}
            </span>
          ))}
        </div>
        <p className={styles.bio}>
          <BionicText>{advisor.bio}</BionicText>
        </p>
        <p className={styles.fit}>{advisor.fit}</p>
      </div>
    </article>
  );
}
