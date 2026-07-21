/**
 * COHESION SYNERGY v0.27 — WEL + COHESION Team Section
 *
 * Core leadership + executive advisory architecture, rendered directly
 * beneath the Ecosystem Partner Readiness panel on /standard. All copy
 * here is the operator's own team/bio content, provided directly for
 * this section — not reproduced from any external deck.
 */
'use client';

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

interface Leader {
  name: string;
  roles: string;
  linkedin?: string;
  bio: string[];
}

const CORE_LEADERSHIP: Leader[] = [
  {
    name: 'Blake Edwards-El',
    roles:
      'Founder, MKBLV.WORLD / Founder, COHESION SYNERGY HUBS©️ / Co-Founder, WEL + COHESION / Chief Visionary Officer / Managing Partner / Ecosystem Architect',
    bio: [
      'Blake Edwards-El is the Founder of MKBLV.WORLD, Founder of COHESION SYNERGY HUBS©️, and Co-Founder of WEL + COHESION, serving as Chief Visionary Officer, Managing Partner, and Ecosystem Architect across the platform.',
      'He leads the vision, systems architecture, and cultural technology layer connecting spatial computing, neural wellness, micro data center infrastructure, humanitarian AI, edutainment, regenerative civic development, and Cultural Wellness™ into one deployable ecosystem.',
      'A former young aviation manufacturing / TRAC aerospace engineer at Boeing / Spirit, Blake brings production logic, design intelligence, and neurodiverse pattern recognition into platform-building. His work translates complexity into felt, buildable, and fundable systems that move culture, capital, wellness, and infrastructure together.',
      'At the core, Blake’s role is to architect the bridge between vision and execution — turning cultural signal, civic need, and infrastructure opportunity into COHESION’s operating model.',
    ],
  },
  {
    name: 'Joshua Kimbrough-El',
    roles: 'Co-Founder, WEL + COHESION / Founder, WEL9 / Capital Chair / Principal & Managing Partner',
    linkedin: 'https://www.linkedin.com/in/communitypartners',
    bio: [
      'Joshua Kimbrough-El is a Co-Founder of WEL + COHESION, Founder of WEL9, and serves as Capital Chair, Principal, and Managing Partner across the ecosystem. His work centers on regenerative economics, private lending strategy, family office alignment, capital architecture, and community-backed infrastructure finance.',
      'As the originator of WEL9, Joshua brings the economic philosophy behind wellness, ownership, and community circulation into the COHESION platform. He helps structure capital pathways that support housing, infrastructure, wellness systems, entrepreneurship, and long-term community wealth.',
    ],
  },
  {
    name: 'Jimmie Lee',
    roles: 'Chair Advisor / Principal Partner — SOTERIA Ltd. Governance Layer, WEL + COHESION',
    linkedin: 'https://www.linkedin.com/in/jimmiel',
    bio: [
      'Jimmie Lee serves as Chair Advisor and Principal Partner across SOTERIA Ltd., the governance layer within WEL + COHESION. His role supports executive structure, fiduciary posture, institutional readiness, deep-tech strategy, and long-term ecosystem governance.',
      'Inside WEL + COHESION, Jimmie helps protect the integrity of the vision as it moves from founder-led momentum into durable institutional architecture. His work directly aligns with the COHESION mission: building systems that reunify culture, capital, wellness, technology, and civic infrastructure into platforms that can outlast their creators.',
    ],
  },
  {
    name: 'Dr. Natanya Wachtel',
    roles: 'Clinical Innovation Chair / Director, COHESION Synergy Hubs / Founder, New Solutions Network / Ecosystem Partner',
    linkedin: 'https://www.linkedin.com/in/natanyawachtel',
    bio: [
      'Dr. Natanya Wachtel serves as Clinical Innovation Chair and Director of COHESION Synergy Hubs, anchoring the ecosystem’s behavioral science, mental wellness, health innovation, and human-centered design layer.',
      'As Founder of New Solutions Network, Dr. Wachtel brings experience across mental wellness, life sciences, health innovation, behavioral-science-informed strategy, and impact-driven ecosystem development. Her role ensures COHESION is not only buildable and fundable, but clinically aware, emotionally intelligent, and designed around people actually healing, learning, and thriving.',
    ],
  },
  {
    name: 'Carmen Lam — KA LA',
    roles: 'AI Governance & Cultural Risk Chair / Bilingual Compliance Advisor, WEL + COHESION',
    bio: [
      'Carmen Lam serves as AI Governance & Cultural Risk Chair and Bilingual Compliance Advisor for WEL + COHESION, supporting ethical technology deployment, multilingual risk review, fintech compliance, and AI governance across community-facing systems.',
      'With 16 years of telecom retail and technical risk management experience serving 20,000+ immigrant households, Carmen brings rare frontline insight into consumer fraud, identity theft, predatory contracts, and technology failure patterns affecting vulnerable communities. Her role helps stress-test AI, fintech, and digital infrastructure before deployment so COHESION scales with cultural awareness, legal sensitivity, and real-world accountability.',
    ],
  },
  {
    name: 'Chairman Hershel Daniels Jr.',
    roles: 'Elder Advisor / Global Civic Legacy Chair — Government, Diaspora Strategy & Cultural Wellness',
    bio: [
      'Chairman Hershel Daniels Jr. serves as Elder Advisor and Global Civic Legacy Chair for WEL + COHESION, supporting high-level alignment across government, private sector strategy, African diaspora development, historical cultural wellness, and long-range civic infrastructure.',
      'His advisory role helps connect COHESION to public-private pathways, FAU / IDIQ-aligned implementation logic, African Union and diaspora-facing frameworks, Juneteenth cultural mobilization, and people-first economic development. Chairman Daniels brings elder wisdom, historical continuity, and global government fluency to the ecosystem — helping the work move with cultural memory, institutional discipline, and legacy responsibility.',
    ],
  },
];

const TEAM_MAP: { leader: string; seat: string; fn: string }[] = [
  { leader: 'Blake Edwards-El', seat: 'CVO / Managing Partner', fn: 'Vision, ecosystem architecture, spatial computing, cultural technology' },
  { leader: 'Joshua Kimbrough-El', seat: 'Co-Founder / Capital Chair', fn: 'Capital architecture, WEL9, regenerative economics, family office pathways' },
  { leader: 'Jimmie Lee', seat: 'Chair Advisor / Principal Partner', fn: 'Governance, institutional stewardship, executive structure, SOTERIA Ltd.' },
  { leader: 'Dr. Natanya Wachtel', seat: 'Clinical Innovation Chair', fn: 'Behavioral science, neural wellness, clinical innovation, human performance' },
  { leader: 'Carmen Lam', seat: 'AI Governance & Cultural Risk Chair', fn: 'AI ethics, bilingual compliance, cultural risk, fintech exposure review' },
  { leader: 'Chairman Hershel Daniels Jr.', seat: 'Elder Advisor / Global Civic Legacy Chair', fn: 'Global government, diaspora strategy, cultural wellness, civic legacy' },
];

const ADVISORY_BOARD: { name: string; domain: string; value: string; committee: string }[] = [
  { name: 'Curtis Whitten', domain: 'Private sector security / government contracting ally', value: 'President, Vend Tech Enterprises; family and advisor; brings high-clearance and public-sector security knowledge across Zone 6 contracting context.', committee: 'Ethics, Governance, Risk & Ecosystem Security' },
  { name: 'Joshua D. Mosshart, MSMF', domain: 'Energy, infrastructure, scale architecture', value: 'Co-Founder, Zenthium.ai; Co-Chair, Malia Ventures; President, Energy Development Partners; chief strategist and business scaler aligned with composable infrastructure, EaaS, and deployment sequencing.', committee: 'Compute, Energy & Infrastructure / Capital' },
  { name: 'Max Rosen', domain: 'Payments, crypto, family-office network access', value: 'Founder of Vantack; supports stablecoin and crypto payment infrastructure, family office network access, distribution, PR, and growth infrastructure.', committee: 'Capital, Regenerative Economics & Tokenization / FACE Market Development' },
  { name: 'Nigel Johnson, MBA', domain: 'Real estate and housing strategy', value: 'Generational real estate investor and educator with board-level housing and HUD-adjacent perspective. Supports housing, real estate deployment, and community ownership strategy.', committee: 'Real Estate, Housing & Built Environment' },
  { name: 'Dr. Natanya Wachtel', domain: 'Behavioral science, wellness strategy, media, AI-health integration', value: 'Clinical Innovation Chair and Founder of New Solutions Network; brings neuroscience, human performance, behavior change, wellness systems, and narrative intelligence into the hub model.', committee: 'Health, Science & Human Performance' },
  { name: 'Damu Winston, MBA, PMP', domain: 'Capital markets, tokenization, enterprise partnership', value: 'Investor and boardroom advisor with tokenization, AI, enterprise partnership, and digital-asset orientation; bridges strategic capital with emerging infrastructure layers.', committee: 'Capital, Regenerative Economics & Tokenization' },
  { name: 'Prof. Dr. Helmar Grabner, MBA', domain: 'Higher education, licensing, accreditation', value: 'Director of Global Humanistic University with licensing and awarding-power context relevant to certification, higher education, international academic pathways, and workforce credentialing.', committee: 'Education, Licensing & Certification' },
  { name: 'Dr. Anthony Will, PhD', domain: 'Engineering, simulation, vehicle systems', value: 'Senior engineer and educator with patents and deep expertise in vehicle modeling, HWIL, propulsion systems, dynamics, validation, and advanced electric-motion control systems.', committee: 'Compute, Energy & Infrastructure / R&D' },
  { name: 'Cory Warfield', domain: 'Tech-for-good growth, coaching, UBI-adjacent thinking', value: 'Supports growth, influence, editorial positioning, founder support, and future-of-work / future-of-economics conversation spaces.', committee: 'FACE Market Development / Capital & Narrative' },
  { name: 'James Googe', domain: 'Brand strategy and experiential marketing', value: 'Senior marketer with 20+ years of national branding experience across major consumer brands, plus culturally rooted activation design.', committee: 'FACE Market Development / Culture & Partnerships' },
];

const COMMITTEES: { title: string; lead: string; support?: string; align?: string; focus: string }[] = [
  { title: 'Vision, Ecosystem Architecture & Cultural Technology', lead: 'Blake Edwards-El', support: 'James Googe, Cory Warfield, Dr. Natanya Wachtel', focus: 'Spatial computing, edutainment, cultural systems, platform storytelling, experiential deployment, FACE market development.' },
  { title: 'Capital, Regenerative Economics & Tokenization', lead: 'Joshua Kimbrough-El', support: 'Max Rosen, Damu Winston, Nigel Johnson', focus: 'Family office pathways, private credit, tokenization, regenerative economic modeling, capital stack logic, investment-readiness.' },
  { title: 'Governance, Risk & Institutional Stewardship', lead: 'Jimmie Lee / SOTERIA Ltd.', support: 'Carmen Lam, Curtis Whitten, Chairman Hershel Daniels Jr.', focus: 'Governance posture, fiduciary discipline, advisory protocols, institutional readiness, non-circumvention, public/private boundaries.' },
  { title: 'Clinical Innovation, Human Performance & Wellness Systems', lead: 'Dr. Natanya Wachtel', support: 'Carmen Lam, Blake Edwards-El', focus: 'Neural wellness, behavioral science, mental health, human flourishing, clinical awareness, AI-health integration, measurable outcomes.' },
  { title: 'Compute, Energy & Infrastructure', lead: 'Joshua D. Mosshart / Dr. Anthony Will', align: 'Blake Edwards-El, Joshua Kimbrough-El', focus: 'Micro data centers, EaaS, infrastructure sequencing, simulation, energy resilience, modular deployment, advanced systems integration.' },
  { title: 'Real Estate, Housing & Built Environment', lead: 'Nigel Johnson', align: 'Blake Edwards-El, Joshua Kimbrough-El, Chairman Daniels', focus: 'Housing strategy, co-living, New Urban development, ownership pathways, HUD-adjacent perspective, real estate operating models.' },
  { title: 'Education, Licensing & Certification', lead: 'Prof. Dr. Helmar Grabner', align: 'Dr. Natanya Wachtel, Joshua Kimbrough-El', focus: 'Higher education pathways, certification, workforce development, global licensing, academic alignment, credentialed learning models.' },
  { title: 'Global Civic Legacy, Diaspora Strategy & Cultural Wellness', lead: 'Chairman Hershel Daniels Jr.', support: 'Blake Edwards-El, Joshua Kimbrough-El, Jimmie Lee', focus: 'Government alignment, African diaspora strategy, historical cultural wellness, Juneteenth mobilization, FAU / IDIQ pathways, Ubuntu-based civic economics.' },
];

const EXPECTATIONS: string[] = [
  'Advise within their stated domain and avoid overreach beyond proven expertise.',
  'Disclose material conflicts, competing interests, or sensitive relationship overlap.',
  'Avoid publicly representing formal partnership, government alignment, or capital commitment without written approval.',
  'Respect restricted information tiers, NDA terms, and non-circumvent protocols.',
  'Support committee review, signal quality, documentation, and ecosystem trust.',
  'Strengthen the platform without creating extraction, confusion, or premature public claims.',
  'Help move qualified opportunities toward readiness, not hype.',
  'Preserve the COHESION standard: fundable, deployable, culturally grounded, and institution-ready.',
];

const sectionLabel: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  marginBottom: 14,
  fontFamily: MONO,
  fontSize: 11,
  letterSpacing: 3,
  color: '#0333FF',
  textTransform: 'uppercase',
  fontWeight: 600,
};

export function TeamSection() {
  return (
    <section
      id="panel-team"
      style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: 'clamp(48px, 8vh, 100px) clamp(24px, 5vw, 80px) clamp(56px, 9vh, 140px)',
        borderTop: '1px solid rgba(43,43,43,0.10)',
      }}
    >
      <div style={{ marginBottom: 40 }}>
        <div style={sectionLabel}>
          <span aria-hidden style={{ width: 32, height: 1, background: 'linear-gradient(90deg, #0333FF, transparent)' }} />
          WEL + COHESION · Ecosystem Partner Readiness
        </div>
        <h2
          style={{
            fontFamily: HELV,
            fontSize: 'clamp(28px, 3.4vw, 44px)',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: '#1E1E1E',
            margin: '0 0 16px',
          }}
        >
          Core Leadership + Executive Advisory Architecture
        </h2>
        <p style={{ fontFamily: HELV, fontSize: 16, lineHeight: 1.65, color: 'rgba(30,30,30,0.72)', maxWidth: 820, margin: '0 0 12px' }}>
          WEL + COHESION is structured as a multi-layer ecosystem team combining vision, capital,
          governance, clinical innovation, AI ethics, cultural wellness, infrastructure, education,
          and global civic strategy.
        </p>
        <p style={{ fontFamily: HELV, fontSize: 16, lineHeight: 1.65, color: 'rgba(30,30,30,0.72)', maxWidth: 820, margin: 0 }}>
          The core leadership group carries the operating spine. The executive advisory board
          strengthens domain credibility, committee review, capital readiness, risk posture, and
          strategic deployment.
        </p>
      </div>

      {/* 1. Core Leadership */}
      <div style={{ marginBottom: 56 }}>
        <h3 style={{ fontFamily: HELV, fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 20px' }}>
          1. Core Leadership Architecture
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          {CORE_LEADERSHIP.map((p) => (
            <div key={p.name} className="glass" style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <h4 style={{ fontFamily: HELV, fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 6px' }}>
                  {p.name}
                </h4>
                <div style={{ fontFamily: HELV, fontSize: 13, fontWeight: 500, color: '#0333FF', lineHeight: 1.5 }}>{p.roles}</div>
                {p.linkedin && (
                  <a
                    href={p.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 1, color: 'rgba(30,30,30,0.45)', textDecoration: 'none', display: 'inline-block', marginTop: 6 }}
                  >
                    LinkedIn ↗
                  </a>
                )}
              </div>
              {p.bio.map((para, i) => (
                <p key={i} style={{ fontFamily: HELV, fontSize: 14, lineHeight: 1.6, color: 'rgba(30,30,30,0.72)', margin: 0 }}>
                  {para}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Core Team Map */}
      <div style={{ marginBottom: 56 }}>
        <h3 style={{ fontFamily: HELV, fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 20px' }}>
          2. Core Team Map
        </h3>
        <div className="glass" style={{ padding: 4, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: HELV, fontSize: 14, minWidth: 640 }}>
            <thead>
              <tr>
                {['Leader', 'Primary Seat', 'Ecosystem Function'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '14px 18px',
                      fontFamily: MONO,
                      fontSize: 10,
                      letterSpacing: 2,
                      textTransform: 'uppercase',
                      color: '#0333FF',
                      borderBottom: '1px solid rgba(43,43,43,0.14)',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TEAM_MAP.map((row) => (
                <tr key={row.leader}>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#1E1E1E', borderBottom: '1px solid rgba(43,43,43,0.08)' }}>{row.leader}</td>
                  <td style={{ padding: '14px 18px', color: 'rgba(30,30,30,0.72)', borderBottom: '1px solid rgba(43,43,43,0.08)' }}>{row.seat}</td>
                  <td style={{ padding: '14px 18px', color: 'rgba(30,30,30,0.72)', borderBottom: '1px solid rgba(43,43,43,0.08)' }}>{row.fn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Executive Advisory Board */}
      <div style={{ marginBottom: 56 }}>
        <h3 style={{ fontFamily: HELV, fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 10px' }}>
          3. Executive Advisory Board
        </h3>
        <p style={{ fontFamily: HELV, fontSize: 15, lineHeight: 1.6, color: 'rgba(30,30,30,0.66)', maxWidth: 820, margin: '0 0 20px' }}>
          Active Roster + Committee Alignment. The Executive Advisory Board supports the ecosystem
          through domain expertise, committee review, strategic relationship mapping, risk
          guidance, and deployment readiness. This roster reflects active or completed-signature
          advisory alignment for the current charter version. Pending sign-ons and honorary
          network relationships are intentionally excluded from the formal governance roster.
        </p>
        <div className="glass" style={{ padding: 4, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: HELV, fontSize: 14, minWidth: 820 }}>
            <thead>
              <tr>
                {['Advisor', 'Primary Domain', 'Strategic Value to Ecosystem', 'Committee Fit'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '14px 18px',
                      fontFamily: MONO,
                      fontSize: 10,
                      letterSpacing: 2,
                      textTransform: 'uppercase',
                      color: '#0333FF',
                      borderBottom: '1px solid rgba(43,43,43,0.14)',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ADVISORY_BOARD.map((row) => (
                <tr key={row.name}>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#1E1E1E', borderBottom: '1px solid rgba(43,43,43,0.08)', whiteSpace: 'nowrap' }}>{row.name}</td>
                  <td style={{ padding: '14px 18px', color: 'rgba(30,30,30,0.72)', borderBottom: '1px solid rgba(43,43,43,0.08)' }}>{row.domain}</td>
                  <td style={{ padding: '14px 18px', color: 'rgba(30,30,30,0.72)', borderBottom: '1px solid rgba(43,43,43,0.08)', maxWidth: 340 }}>{row.value}</td>
                  <td style={{ padding: '14px 18px', color: 'rgba(30,30,30,0.72)', borderBottom: '1px solid rgba(43,43,43,0.08)' }}>{row.committee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Executive Committee Structure */}
      <div style={{ marginBottom: 56 }}>
        <h3 style={{ fontFamily: HELV, fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 20px' }}>
          4. Executive Committee Structure
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {COMMITTEES.map((c) => (
            <div key={c.title} className="glass" style={{ padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h4 style={{ fontFamily: HELV, fontSize: 15, fontWeight: 700, letterSpacing: '-0.005em', color: '#1E1E1E', margin: 0 }}>{c.title}</h4>
              <div style={{ fontFamily: HELV, fontSize: 13, color: '#0333FF', fontWeight: 600 }}>Lead: {c.lead}</div>
              {c.support && <div style={{ fontFamily: HELV, fontSize: 13, color: 'rgba(30,30,30,0.6)' }}>Support: {c.support}</div>}
              {c.align && <div style={{ fontFamily: HELV, fontSize: 13, color: 'rgba(30,30,30,0.6)' }}>Strategic Alignment: {c.align}</div>}
              <div style={{ fontFamily: HELV, fontSize: 13, lineHeight: 1.55, color: 'rgba(30,30,30,0.72)', marginTop: 4 }}>{c.focus}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Advisor Operating Expectations */}
      <div style={{ marginBottom: 56 }}>
        <h3 style={{ fontFamily: HELV, fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 10px' }}>
          5. Advisor Operating Expectations
        </h3>
        <p style={{ fontFamily: HELV, fontSize: 15, lineHeight: 1.6, color: 'rgba(30,30,30,0.66)', margin: '0 0 18px' }}>
          Executive advisors are expected to support the ecosystem with discipline, clarity, and restraint.
        </p>
        <div className="glass" style={{ padding: '22px 24px' }}>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {EXPECTATIONS.map((e) => (
              <li key={e} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, fontFamily: HELV, fontSize: 15, lineHeight: 1.55, color: 'rgba(30,30,30,0.78)' }}>
                <span aria-hidden style={{ color: '#0333FF', fontSize: 10, marginTop: 7, flexShrink: 0 }}>◆</span>
                {e}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 6. Positioning statement */}
      <div>
        <h3 style={{ fontFamily: HELV, fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em', color: '#1E1E1E', margin: '0 0 14px' }}>
          6. Simple Positioning Statement
        </h3>
        <div style={{ borderLeft: '2px solid #0333FF', paddingLeft: 24, maxWidth: 820 }}>
          <p style={{ fontFamily: HELV, fontSize: 16, lineHeight: 1.7, color: 'rgba(30,30,30,0.78)', margin: '0 0 14px' }}>
            The WEL + COHESION team is intentionally built as a multi-disciplinary operating council.
          </p>
          <p style={{ fontFamily: HELV, fontSize: 16, lineHeight: 1.7, color: 'rgba(30,30,30,0.78)', margin: '0 0 14px' }}>
            Blake carries the vision and ecosystem architecture. Joshua structures the capital and
            regenerative economics. Jimmie protects governance and institutional readiness. Dr.
            Natanya anchors wellness and human performance. Carmen protects AI, fintech, language,
            and cultural risk. Chairman Daniels provides elder guidance across government, diaspora,
            and civic legacy.
          </p>
          <p style={{ fontFamily: HELV, fontSize: 16, lineHeight: 1.7, color: 'rgba(30,30,30,0.78)', margin: '0 0 14px' }}>
            The executive advisors extend the platform into energy, infrastructure, housing,
            education, brand, capital markets, security, tokenization, and cultural deployment.
          </p>
          <p style={{ fontFamily: HELV, fontSize: 16, lineHeight: 1.7, color: 'rgba(30,30,30,0.78)', margin: 0 }}>
            Together, this creates a team that can speak to cities, capital, community, culture, and
            infrastructure without losing the mission.
          </p>
        </div>
      </div>
    </section>
  );
}
