'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

// Module-scoped — survives React state but NOT a page reload.
// NO localStorage / sessionStorage / cookies / indexedDB by design.
let MODULE_UNLOCKED = false;

const PASS = 'COHESION9';

const BOOT_PHRASE = [
  'REGENERATIVE ECONOMICS.',
  'RESTORATIVE SYNERGY.',
  'EMERGE TOGETHER.',
  'INNOVATE. FACILITATE. MANIFEST.',
  'W·E·L ON OUR WAY TO GROWTH.',
];

export function SiteGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(MODULE_UNLOCKED);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cycle the boot phrase
  useEffect(() => {
    if (unlocked) return;
    const t = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % BOOT_PHRASE.length);
    }, 2600);
    return () => clearInterval(t);
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked) {
      inputRef.current?.focus();
    }
  }, [unlocked]);

  const onSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      // Normalize aggressively — strip everything except A-Z/0-9 and uppercase.
      // Defeats mobile autocorrect, smart quotes, hidden whitespace, etc.
      const normalized = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (normalized === PASS) {
        MODULE_UNLOCKED = true;
        setUnlocked(true);
        setError(null);
      } else {
        setError(
          normalized.length === 0
            ? 'Enter your access phrase.'
            : `Access phrase not recognized. ("${normalized.slice(0, 16)}")`
        );
      }
    },
    [value]
  );

  if (unlocked) return <>{children}</>;

  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background:
          'radial-gradient(ellipse at 50% 35%, #FFFFFF 0%, #F7F6FA 45%, #F1F0F5 100%)',
        color: '#1E1E1E',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily:
          "'Archivo', 'Archivo Black', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      }}
    >
      {/* Subtle volumetric grain */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 20% 80%, rgba(179,178,218,0.28), transparent 50%), radial-gradient(circle at 80% 20%, rgba(3,51,255,0.05), transparent 55%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: 'min(560px, 100%)',
          padding: '40px 36px',
          borderRadius: '28px',
          background: '#FFFFFF',
          border: '1px solid rgba(43,43,43,0.12)',
          boxShadow:
            '0 30px 80px rgba(43,43,43,0.08), inset 0 1px 0 rgba(43,43,43,0.03)',
        }}
      >
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.32em',
            color: 'rgba(30,30,30,0.62)',
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            marginBottom: 14,
          }}
        >
          COHESION SYNERGY · v0.19
        </div>

        <h1
          style={{
            fontSize: 'clamp(28px, 4.2vw, 40px)',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.015em',
            margin: 0,
            marginBottom: 14,
            color: '#1E1E1E',
          }}
        >
          One world. Enter together.
        </h1>

        <p
          style={{
            fontSize: 15,
            lineHeight: 1.5,
            color: 'rgba(30,30,30,0.72)',
            margin: 0,
            marginBottom: 22,
          }}
        >
          Private preview for the COHESION core team and aligned ecosystem partners.
          Enter the access phrase shared in your briefing.
        </p>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ display: 'block' }}>
            <span
              style={{
                fontSize: 11,
                letterSpacing: '0.28em',
                fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
                color: 'rgba(30,30,30,0.62)',
                display: 'block',
                marginBottom: 8,
              }}
            >
              ACCESS PHRASE
            </span>
            <input
              ref={inputRef}
              type="password"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              inputMode="text"
              name="access-phrase"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSubmit(e as unknown as React.FormEvent);
                }
              }}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(43,43,43,0.24)',
                background: '#FFFFFF',
                color: '#1E1E1E',
                fontSize: 16,
                letterSpacing: '0.04em',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          </label>

          {error && (
            <div
              style={{
                fontSize: 13,
                color: '#C4361A',
                letterSpacing: '0.02em',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{
              marginTop: 6,
              padding: '14px 18px',
              borderRadius: '14px',
              border: '1px solid rgba(3,51,255,0.4)',
              background: '#0333FF',
              color: '#FFFFFF',
              fontSize: 14,
              letterSpacing: '0.18em',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            }}
          >
            ENTER
          </button>
        </form>

        <div
          style={{
            marginTop: 28,
            paddingTop: 22,
            borderTop: '1px solid rgba(43,43,43,0.12)',
            minHeight: 22,
            fontSize: 12,
            letterSpacing: '0.28em',
            fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
            color: 'rgba(30,30,30,0.55)',
            transition: 'opacity 0.4s ease',
          }}
        >
          {BOOT_PHRASE[phraseIdx]}
        </div>
      </div>
    </main>
  );
}
