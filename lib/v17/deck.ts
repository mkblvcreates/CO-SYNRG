/**
 * COHESION SYNERGY v0.17 — Deck Content Registry
 *
 * Six verbatim deck panels rendered as SpatialCards. The SAME registry
 * powers the flat home (/) and the world overlay cards (/world). Content
 * is transcribed verbatim from the uploaded deck images.
 *
 * Panel → Perspective mapping (camera beats inside the underwater firmament):
 *   0 cover           → arrival
 *   1 wellness+civic  → orbit
 *   2 strategic scope → cohesion
 *   3 capital spine   → spine
 *   4 operating spine → hub
 *   5 community       → campus
 *   6 partner         → onramp
 *
 * NO localStorage / sessionStorage. Module-scoped data only.
 */

export interface DeckTile {
  /** "01" .. "06" for numbered tiles, or undefined for unnumbered tiles */
  index?: string;
  title: string;
  body: string;
}

export interface DeckStat {
  amount: string;
  label: string;
  /** optional projection copy — renders the card as a click-to-expand disclosure */
  detail?: string;
}

export interface DeckList {
  heading: string;
  items: string[];
}

export interface DeckZone {
  name: string;
  function: string;
}

export interface DeckPanel {
  /** unique panel id used as anchor */
  id: string;
  /** which scene perspective this panel binds to in /world */
  perspectiveId: string;
  /** "Section 01" ... "Section 05", or "" for cover */
  section: string;
  /** big chrome heading */
  title: string;
  /** small line beneath the section number */
  eyebrow: string;
  /** opening paragraph (italic-tone subhead in deck) */
  subhead?: string;
  /** sequence of numbered or unnumbered content tiles */
  tiles?: DeckTile[];
  /** large dollar / KPI tiles (capital panel) */
  stats?: DeckStat[];
  /** column lists (sources / uses) */
  lists?: DeckList[];
  /** micro-campus zones table */
  zones?: DeckZone[];
  /** closing paragraph */
  closing?: string;
  /** bottom strip taxonomy chips (uppercase) */
  strip?: string[];
  /** optional pull-quote rendered above tiles */
  pullquote?: string;
  /** flat-route fallback for SEO / accessibility */
  flatRoute: string;
}

/** Panel 0 — COVER (Wellness + Civic Cohesion) */
const coverPanel: DeckPanel = {
  id: 'cover',
  perspectiveId: 'arrival',
  section: '',
  eyebrow: 'COHESION SYNERGY',
  title: 'Wellness + Civic Cohesion',
  subhead:
    'Restorative humanity, civic innovation, and regenerative systems — coordinated into deployable micro-campus and hub models.',
  tiles: [
    {
      title: 'People First',
      body:
        'Wellness, education, and human development are the organizing spine, not an amenity layer.',
    },
    {
      title: 'Civic Innovation',
      body:
        'Public-health compatible, civic-ready, modular by design. Built to be adopted, not pitched.',
    },
    {
      title: 'Regenerative Systems',
      body:
        'Closed-loop infrastructure, regenerative economics, applied R&D, and stewardship discipline.',
    },
    {
      title: 'Evidence + Impact',
      body:
        'Measured outcomes across workforce, wellness, financial literacy, and home-ownership pathways.',
    },
  ],
  strip: ['RESTORATIVE HUMANITY', 'CIVIC INNOVATION', 'REGENERATIVE SYSTEMS'],
  flatRoute: '/',
};

/** Panel 1 — WELLNESS & CIVIC COHESION */
const wellnessCivicPanel: DeckPanel = {
  id: 'wellness-civic',
  perspectiveId: 'orbit',
  section: 'Section 01',
  eyebrow: 'Core carrier of the COHESION ecosystem',
  title: 'Wellness & Civic Cohesion',
  subhead:
    'The first operating layer of every Hub, Station, and Campus — the place where the system meets the human.',
  tiles: [
    {
      index: '01',
      title: 'Core Carrier',
      body:
        'Wellness and civic cohesion are the carrier signal across every operating zone — not a programmatic add-on.',
    },
    {
      index: '02',
      title: 'Phase 0 Pilot',
      body:
        'Wichita Opportunity Zone, District 1 — Hunter Health Clinic anchor partnership under Phase 0 origination.',
    },
    {
      index: '03',
      title: 'Capital Posture',
      body:
        'Civic-compatible capital stack. Stablecoin and traditional lanes both supported under compliant structure.',
    },
    {
      index: '04',
      title: 'Innovation Stack',
      body:
        'Neural wellness, civic engagement, AI + agriculture, and regenerative economics co-located in one footprint.',
    },
    {
      index: '05',
      title: 'Economic + Civic Model',
      body:
        'Workforce, residency, and community ownership pathways are designed into the operating model, not added later.',
    },
    {
      index: '06',
      title: 'Strategic Dialogue',
      body:
        'Civic, philanthropic, and institutional counterparties enter through Phase 0 dialogue and qualification.',
    },
  ],
  strip: [
    'NEURAL WELLNESS',
    'CIVIC ENGAGEMENT',
    'AI + AGRICULTURE',
    'REGENERATIVE ECONOMICS',
  ],
  flatRoute: '/whitepaper',
};

/** Panel a0 — STRATEGIC SCOPE */
const strategicScopePanel: DeckPanel = {
  id: 'strategic-scope',
  perspectiveId: 'cohesion',
  section: 'Section 02',
  eyebrow: 'Operating scope across civic, wellness, culture, infrastructure, and tech',
  title: 'Strategic Scope',
  subhead:
    'A coordinated surface area large enough to be material to a city — small enough to deploy at neighborhood scale.',
  tiles: [
    {
      index: '01',
      title: 'Civic Systems',
      body:
        'Public-health compatibility, civic partnership, and stewardship discipline are first-order design constraints.',
    },
    {
      index: '02',
      title: 'Wellness',
      body:
        'Restorative humanity as the operating baseline — clinical, behavioral, and community wellness in one footprint.',
    },
    {
      index: '03',
      title: 'Face Market',
      body:
        'Edutainment and cultural surface that turns the campus outward — discoverable, repeatable, civic-friendly.',
    },
    {
      index: '04',
      title: 'Spatial Computing',
      body:
        'Applied AI, spatial media, and immersive interfaces support — never replace — the human operating spine.',
    },
    {
      index: '05',
      title: 'Capital Pathways',
      body:
        'Phase 0 origination clears the path for institutional, civic, philanthropic, and stablecoin capital.',
    },
    {
      index: '06',
      title: 'Global Deployment',
      body:
        'The Hub archetype is templated for replication — Wichita reference site, then deployable markets at scale.',
    },
  ],
  strip: ['WELLNESS', 'CIVIC', 'CULTURE', 'INFRASTRUCTURE', 'TECH'],
  flatRoute: '/ecosystem',
};

/** Panel 2 — CAPITAL SPINE + PILOT GROUND */
const capitalSpinePanel: DeckPanel = {
  id: 'capital-spine',
  perspectiveId: 'spine',
  section: 'Section 02',
  eyebrow: 'Capital architecture and Wichita pilot ground',
  title: 'Capital Spine + Pilot Ground',
  subhead:
    'A staged, civic-compatible capital sequence anchored to a transferable pilot. Numbers below are pilot-stage planning figures, not commitments.',
  stats: [
    { amount: '$20M', label: 'Catalytic Impact Investment Frame' },
    { amount: '$10M', label: 'Operating Credit Pathway' },
    { amount: '$10M', label: 'Revolving Community Loan Pool' },
    { amount: '5-YR', label: 'Pro Forma Planning Horizon' },
    {
      amount: '$350M',
      label: 'Catalytic Impact Reference',
      detail:
        'The 5-YR pro forma horizon projects toward this catalytic impact reference — sized for compatibility across 10 thematic hubs, spanning philanthropic, private, and civic capital systems alongside infrastructure incubator projects as the measured impact.',
    },
  ],
  tiles: [
    {
      index: '01',
      title: 'Capital Logic',
      body:
        'Capital follows civic readiness — Phase 0 qualification de-risks every downstream tranche and structure.',
    },
    {
      index: '02',
      title: 'Transferable Pilot',
      body:
        'Wichita Hub is the reference deployment — operating template, financial model, and partner stack travel.',
    },
    {
      index: '03',
      title: 'Staged Sequence',
      body:
        'Origination → qualification → build-out → activation. No tranche advances without the prior stage closed.',
    },
    {
      index: '04',
      title: 'Revenue Architecture',
      body:
        'Pillar revenue stacks — wellness, edutainment, residency, workforce, compute — compounded across the footprint.',
    },
  ],
  lists: [
    {
      heading: 'Sources of Capital',
      items: [
        'Civic + philanthropic lane',
        'Stablecoin + aligned capital lane',
        'Institutional infrastructure capital',
        'Anchor-institution co-investment',
      ],
    },
    {
      heading: 'Uses of Capital',
      items: [
        'Phase 0 origination + qualification',
        'Anchor build + pod fabrication',
        'Operating spine + activation cohort',
        'Civic, partner, and stewardship reserves',
      ],
    },
  ],
  flatRoute: '/investor-portal',
};

/** Panel 3 — INTEGRATED OPERATING SPINE */
const operatingSpinePanel: DeckPanel = {
  id: 'operating-spine',
  perspectiveId: 'hub',
  section: 'Section 03',
  eyebrow: 'WEL Stations · Deep Labs · Edutainment · Civic Wellness · SML.PLNT',
  title: 'Integrated Operating Spine',
  subhead:
    'Six micro-campus zones connected by a single operating corridor. Every Hub walks every site through the same sequence.',
  pullquote:
    'The spine is not a department chart — it is a corridor every site walks through.',
  zones: [
    { name: 'Entry Threshold', function: 'Civic interface, intake, orientation, public welcome.' },
    { name: 'Wellness Field', function: 'Clinical, behavioral, and community wellness operations.' },
    { name: 'Community Core', function: 'Programming, gathering, workforce, residency cohort space.' },
    { name: 'Edutainment Surface', function: 'Outward-facing culture, learning, and spatial-media activations.' },
    { name: 'Economic Interface', function: 'Capital ops, stablecoin lane, partner + stewardship workflows.' },
    { name: 'Mobility Back-End', function: 'Infrastructure, compute, agriculture, logistics, services.' },
  ],
  tiles: [
    {
      title: 'Deep Labs',
      body:
        'Applied R&D embedded inside the operating footprint — not separated into a campus-adjacent building.',
    },
    {
      title: 'Collaborative AI',
      body:
        'Multi-agent assistance for partners, residents, and operators — coordination as the product.',
    },
    {
      title: 'Agriculture Innovation',
      body:
        'Closed-loop, regenerative agriculture co-located with wellness and community programming.',
    },
    {
      title: 'Edutainment',
      body:
        'Cultural and educational surface that turns the campus outward — civic, discoverable, repeatable.',
    },
  ],
  strip: ['ACCESS', 'RESTORE', 'LEARN', 'BUILD', 'CIRCULATE'],
  flatRoute: '/the-council',
};

/** Panel 4 — COMMUNITY BENEFIT + VALIDATION */
const communityPanel: DeckPanel = {
  id: 'community-benefit',
  perspectiveId: 'campus',
  section: 'Section 04',
  eyebrow: 'Workforce · Wellness · Financial Literacy · Home Ownership Pathways',
  title: 'Community Benefit + Validation',
  subhead:
    'Community outcomes are engineered into the operating model — measured, reported, and adapted in cohort cycles.',
  tiles: [
    {
      index: '01',
      title: 'Workforce Pathways',
      body:
        'Wellness, infrastructure, compute, and agriculture roles trained on-site under partner curriculum.',
    },
    {
      index: '02',
      title: 'Clinical + Behavioral Wellness',
      body:
        'Hunter Health Clinic anchor model — restorative humanity integrated with civic and economic supports.',
    },
    {
      index: '03',
      title: 'Financial Literacy',
      body:
        'Stablecoin onboarding, household financial planning, and credit-building under compliant structure.',
    },
    {
      index: '04',
      title: 'Home-Ownership Pathways',
      body:
        'Residency cohorts feed into ownership pipelines through CDFI, CDE, and aligned-capital partners.',
    },
    {
      index: '05',
      title: 'Research + Evidence',
      body:
        'Outcomes are tracked under stewardship — measurement is part of the operating model, not a report.',
    },
    {
      index: '06',
      title: 'Scale Discipline',
      body:
        'Listen → Pilot → Measure → Adapt → Redeploy. Replication happens only after evidence holds.',
    },
  ],
  closing:
    'The cohort sequence — Listen, Pilot, Measure, Adapt, Redeploy — is the only path from Wichita to a second market.',
  strip: ['TRUST', 'SKILLS', 'OWNERSHIP', 'RESEARCH', 'SCALE'],
  flatRoute: '/community-asset-map',
};

/** Panel 5 — ECOSYSTEM PARTNER READINESS */
const partnerPanel: DeckPanel = {
  id: 'partner-readiness',
  perspectiveId: 'onramp',
  section: 'Section 05',
  eyebrow: 'Civic, clinical, capital, and legacy partners in active dialogue',
  title: 'Ecosystem Partner Readiness',
  subhead:
    'Phase 0 origination has produced a partner stack across civic, clinical, capital, and legacy domains.',
  tiles: [
    {
      title: 'Dr. Natanya Wachtel — NSN',
      body:
        'Research and behavioral-science partnership supporting outcomes design and measurement architecture.',
    },
    {
      title: 'Ryan Castle — Whole Health',
      body:
        'Clinical and integrative-wellness partnership feeding the wellness field and community core programming.',
    },
    {
      title: 'Timothy Cox — West End CDE',
      body:
        'Community Development Entity partnership opening civic-compatible capital and residency pathways.',
    },
    {
      title: 'J.W. Stokes Legacy Signal',
      body:
        'Legacy and stewardship signal — long-horizon civic alignment, not transactional capital posture.',
    },
  ],
  lists: [
    {
      heading: '90-Day Activation Sequence',
      items: [
        '01 — Civic + clinical partner confirmations close.',
        '02 — Phase 0 origination report packaged for capital diligence.',
        '03 — Pilot site qualification + anchor build sequence opens.',
        '04 — First cohort onboarding and outcomes baseline begin.',
      ],
    },
  ],
  closing:
    'Partnership enters through Phase 0 dialogue, not through pitch. Qualification, compliance, and stewardship come before commitments.',
  strip: ['CIVIC', 'CLINICAL', 'CAPITAL', 'LEGACY', 'STEWARDSHIP'],
  flatRoute: '/partnership',
};

export const deckPanels: DeckPanel[] = [
  coverPanel,
  wellnessCivicPanel,
  strategicScopePanel,
  capitalSpinePanel,
  operatingSpinePanel,
  communityPanel,
  partnerPanel,
];

export function panelById(id: string): DeckPanel | undefined {
  return deckPanels.find((p) => p.id === id);
}

export function panelByPerspective(perspectiveId: string): DeckPanel | undefined {
  return deckPanels.find((p) => p.perspectiveId === perspectiveId);
}
