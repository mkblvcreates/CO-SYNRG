'use client';

import { useState, CSSProperties, FormEvent, ChangeEvent } from 'react';

const INTEREST_OPTIONS = [
  'WEL Station Pilot',
  'Synergy Hub Partnership',
  'CO-LABS Research',
  'Investor / Capital',
  'Civic Resource Mapping',
  'Other',
] as const;

interface FormState {
  name: string;
  organization: string;
  role: string;
  email: string;
  interest: string;
  region: string;
  intent: string;
}

const INITIAL_STATE: FormState = {
  name: '',
  organization: '',
  role: '',
  email: '',
  interest: '',
  region: '',
  intent: '',
};

const MAX_INTENT = 500;

export function ApplicationForm() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    if (name === 'intent' && value.length > MAX_INTENT) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // No-op submission — do not persist or transmit data
    setSubmitted(true);
  }

  // ── Shared style factories ────────────────────────────────────────────────

  const glass: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '22px',
    padding: '40px',
    boxShadow: '0 2px 24px rgba(0,0,0,0.32)',
    maxWidth: '600px',
    width: '100%',
  };

  const labelStyle: CSSProperties = {
    display: 'block',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.65)',
    marginBottom: '6px',
  };

  const inputBase: CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '10px',
    padding: '11px 14px',
    fontSize: '15px',
    color: '#e8f3fa',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    transition: 'border-color 200ms ease',
  };

  const fieldGroupStyle: CSSProperties = {
    marginBottom: '20px',
  };

  const gridStyle: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  };

  const headingStyle: CSSProperties = {
    fontSize: '24px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    marginBottom: '6px',
  };

  const subheadStyle: CSSProperties = {
    fontSize: '14px',
    color: 'rgba(207,232,255,0.6)',
    marginBottom: '32px',
    lineHeight: 1.5,
  };

  const submitStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#0333FF',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '13px 24px',
    fontSize: '14px',
    fontWeight: 600,
    letterSpacing: '0.04em',
    cursor: 'pointer',
    transition: 'opacity 200ms ease, transform 200ms ease',
    fontFamily: 'inherit',
  };

  // ── Success state ─────────────────────────────────────────────────────────

  if (submitted) {
    return (
      <div style={glass}>
        <div style={{
          textAlign: 'center',
          padding: '16px 0',
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'rgba(3,51,255,0.14)',
            border: '1px solid rgba(3,51,255,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: '22px',
          }}>✓</div>
          <div style={{ fontSize: '20px', fontWeight: 600, color: '#f5fbff', marginBottom: '12px' }}>
            Thank you.
          </div>
          <div style={{ fontSize: '15px', lineHeight: 1.65, color: 'rgba(232,243,250,0.75)', maxWidth: '380px', margin: '0 auto' }}>
            Your application has been received. We&apos;ll review and respond within 5 business days.
          </div>
        </div>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────

  return (
    <div style={glass}>
      <div style={headingStyle}>Apply for Partnership</div>
      <div style={subheadStyle}>
        Submit your interest and we will be in touch to explore alignment.
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Row: Name + Organization */}
        <div style={gridStyle}>
          <div style={fieldGroupStyle}>
            <label htmlFor="csf-name" style={labelStyle}>Name</label>
            <input
              id="csf-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleChange}
              style={inputBase}
              placeholder="Your full name"
              autoComplete="name"
            />
          </div>
          <div style={fieldGroupStyle}>
            <label htmlFor="csf-org" style={labelStyle}>Organization</label>
            <input
              id="csf-org"
              name="organization"
              type="text"
              value={form.organization}
              onChange={handleChange}
              style={inputBase}
              placeholder="Company or institution"
              autoComplete="organization"
            />
          </div>
        </div>

        {/* Row: Role + Email */}
        <div style={gridStyle}>
          <div style={fieldGroupStyle}>
            <label htmlFor="csf-role" style={labelStyle}>Role</label>
            <input
              id="csf-role"
              name="role"
              type="text"
              value={form.role}
              onChange={handleChange}
              style={inputBase}
              placeholder="Your title or role"
            />
          </div>
          <div style={fieldGroupStyle}>
            <label htmlFor="csf-email" style={labelStyle}>Email</label>
            <input
              id="csf-email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              style={inputBase}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
        </div>

        {/* Interest area */}
        <div style={fieldGroupStyle}>
          <label htmlFor="csf-interest" style={labelStyle}>Interest Area</label>
          <select
            id="csf-interest"
            name="interest"
            required
            value={form.interest}
            onChange={handleChange}
            style={{ ...inputBase, appearance: 'none', WebkitAppearance: 'none' }}
          >
            <option value="" disabled style={{ background: '#0a1c2a' }}>Select an area</option>
            {INTEREST_OPTIONS.map((opt) => (
              <option key={opt} value={opt} style={{ background: '#0a1c2a' }}>{opt}</option>
            ))}
          </select>
        </div>

        {/* Region */}
        <div style={fieldGroupStyle}>
          <label htmlFor="csf-region" style={labelStyle}>Region / Market</label>
          <input
            id="csf-region"
            name="region"
            type="text"
            value={form.region}
            onChange={handleChange}
            style={inputBase}
            placeholder="City, state, or region"
          />
        </div>

        {/* Intent textarea */}
        <div style={fieldGroupStyle}>
          <label htmlFor="csf-intent" style={labelStyle}>Brief Intent</label>
          <textarea
            id="csf-intent"
            name="intent"
            required
            value={form.intent}
            onChange={handleChange}
            rows={5}
            style={{
              ...inputBase,
              resize: 'vertical',
              minHeight: '100px',
            }}
            placeholder="Describe your interest or goals in 2–4 sentences."
          />
          <div style={{
            fontSize: '11px',
            color: form.intent.length > MAX_INTENT * 0.9
              ? 'rgba(255,136,102,0.8)'
              : 'rgba(207,232,255,0.4)',
            textAlign: 'right',
            marginTop: '4px',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {form.intent.length} / {MAX_INTENT}
          </div>
        </div>

        <button
          type="submit"
          style={submitStyle}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
        >
          Submit application →
        </button>
      </form>
    </div>
  );
}
