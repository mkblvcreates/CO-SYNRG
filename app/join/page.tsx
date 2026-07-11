'use client';

import { GlassCard } from '@/components/spatial/GlassCard';

const APPLICATION_TYPES = [
  'Partnership Inquiry',
  'Investor / Family Office Inquiry',
  'Community Asset Submission',
  'Landbank / Site Submission',
  'Wellness Provider Registration',
  'FACE Market Vendor / Creator Registration',
  'Council / Advisory Nomination',
  '2026 Deployable Market Inquiry',
  'ORBITL Dashboard Access Request',
];

export default function JoinPage() {
  return (
    <main className="route-page">
      <section className="route-hero">
        <p className="route-eyebrow">Join COHESION SYNERGY</p>
        <h1 className="route-title">Find your place in the build.</h1>
        <p className="route-subtitle">
          Whether you are a community partner, investor, civic institution, creator, wellness
          provider, technologist, developer, or advisor, COHESION begins with alignment.
        </p>
      </section>

      <section className="route-body">
        <GlassCard>
          <h2>Application Types</h2>
          <ul>
            {APPLICATION_TYPES.map((type) => (
              <li key={type}>{type}</li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard>
          <h2>Tell us about yourself</h2>
          <p>
            Submit your information below. The first review confirms mission alignment, role
            clarity, ethical fit, and readiness. If aligned, the next step is a short discovery
            conversation or dashboard onboarding pathway.
          </p>

          <form
            style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '8px' }}
            onSubmit={(e) => e.preventDefault()}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
              {[
                { label: 'Name', type: 'text', placeholder: 'Full name' },
                { label: 'Organization', type: 'text', placeholder: 'Organization or company' },
                { label: 'Role', type: 'text', placeholder: 'Your title or function' },
                { label: 'Email', type: 'email', placeholder: 'you@example.com' },
                { label: 'Phone', type: 'tel', placeholder: 'Optional' },
                { label: 'Website', type: 'url', placeholder: 'https://' },
                { label: 'City / Market', type: 'text', placeholder: 'City and state or region' },
              ].map((field) => (
                <div key={field.label}>
                  <label style={{ display: 'block', fontSize: '13px', color: 'rgba(207,232,255,0.7)', marginBottom: '6px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: '10px',
                      color: '#e8f3fa',
                      fontSize: '15px',
                      outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'rgba(207,232,255,0.7)', marginBottom: '6px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Application Type
              </label>
              <select
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  color: '#e8f3fa',
                  fontSize: '15px',
                  outline: 'none',
                }}
              >
                <option value="">Select application type</option>
                {APPLICATION_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'rgba(207,232,255,0.7)', marginBottom: '6px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                What are you bringing?
              </label>
              <textarea
                rows={4}
                placeholder="Describe the value, capability, resource, or idea you are contributing."
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  color: '#e8f3fa',
                  fontSize: '15px',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'rgba(207,232,255,0.7)', marginBottom: '6px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                What do you need?
              </label>
              <textarea
                rows={4}
                placeholder="Describe the support, partnership, access, or resources you are seeking."
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  color: '#e8f3fa',
                  fontSize: '15px',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', color: 'rgba(207,232,255,0.7)', marginBottom: '6px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Is this submission public, private, or confidential?
              </label>
              <select
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  color: '#e8f3fa',
                  fontSize: '15px',
                  outline: 'none',
                }}
              >
                <option value="">Select visibility level</option>
                <option value="public">Public</option>
                <option value="private">Private</option>
                <option value="confidential">Confidential</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <input type="checkbox" id="consent" style={{ marginTop: '3px', width: '18px', height: '18px' }} />
              <label htmlFor="consent" style={{ fontSize: '15px', color: 'rgba(232,243,250,0.75)', lineHeight: '1.5' }}>
                I consent to follow-up from the COHESION team regarding my submission.
              </label>
            </div>

            <button
              type="submit"
              className="route-btn route-btn-primary"
              style={{ alignSelf: 'flex-start', cursor: 'pointer', border: 'none' }}
            >
              Submit Application
            </button>
          </form>

          <p style={{ marginTop: '32px', fontSize: '14px', color: 'rgba(232,243,250,0.5)', lineHeight: '1.6' }}>
            Thank you for entering the COHESION alignment process. Your submission will be
            reviewed for mission fit, readiness, source clarity, and appropriate routing.
            If aligned, the next step is a short discovery conversation or dashboard
            onboarding pathway.
          </p>
        </GlassCard>
      </section>
    </main>
  );
}
