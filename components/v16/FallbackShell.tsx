/**
 * COHESION SYNERGY v0.16 — Fallback Shell
 *
 * Shown when WebGL2 is unavailable. Routes users to flat pages so the
 * site remains usable for SEO, accessibility, and low-power contexts.
 */
'use client';
import { useWorld } from '@/lib/v16/store';

export function FallbackShell() {
  const phase = useWorld((s) => s.phase);
  if (phase !== 'fallback') return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: '#04101a',
        color: '#d8e7e3',
        display: 'grid',
        placeItems: 'center',
        padding: '6vh 5vw',
      }}
    >
      <div style={{ maxWidth: 560, textAlign: 'center' }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: '#7fb3aa', marginBottom: 18 }}>
          COHESION · WEL
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 300, letterSpacing: 2, color: '#e9d9b6', margin: '0 0 18px' }}>
          SYNERGY
        </h1>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: '#9fb6b0', marginBottom: 28 }}>
          The spatial experience requires WebGL2. Continue to the flat operating pages.
        </p>
        <ul
          style={{
            listStyle: 'none', padding: 0, margin: 0,
            display: 'grid', gap: 10, fontSize: 12, letterSpacing: 2,
          }}
        >
          {[
            ['/', 'Home'],
            ['/ecosystem', 'Ecosystem'],
            ['/whitepaper', 'Whitepaper'],
            ['/partnership', 'Partnership'],
            ['/investor-portal', 'Investor / Diligence'],
            ['/community-asset-map', 'Civic Resource Map'],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} style={{ color: '#cfb87a', textDecoration: 'none', letterSpacing: 3 }}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
