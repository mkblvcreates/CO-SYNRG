'use client';

/**
 * GlobalNav — minimal floating glass pill.
 *
 * Design intent (v0.15 fix pass):
 *   • Single line. CO mark only on the left (no wordmark text noise).
 *   • Six primary slots, three of which are grouped dropdowns.
 *   • HoloCoMark 3D portal slot on the right (always present, fixed size).
 *   • Mobile <768px: hamburger only → MobileDrawer.
 *   • Uses AppLink (relative-href wrapper) so links work under the proxy.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { CoMarkSvg } from '@/components/ui/CoMarkSvg';
import { MobileDrawer } from './MobileDrawer';
import { AppLink } from '@/lib/app-link';

/* ─────────────────────────────────────────────
   Navigation model — grouped, six primary slots
───────────────────────────────────────────── */

type LeafItem = { label: string; href: string };
type Group = { label: string; items: LeafItem[]; activePrefix: string };
type Slot = { kind: 'link'; label: string; href: string } | { kind: 'group'; group: Group };

const ECOSYSTEM: Group = {
  label: 'Ecosystem',
  activePrefix: '/ecosystem',
  items: [
    { label: 'COHESION Synergy Hubs', href: '/ecosystem/synergy-hubs' },
    { label: 'CO-LABS · SYNRG R&D', href: '/ecosystem/colabs-synrg-tech' },
    { label: 'Synergy Living', href: '/ecosystem/synergy-living' },
    { label: 'COHESION Wellness', href: '/ecosystem/cohesion-wellness' },
    { label: 'FACE Market', href: '/ecosystem/face-market' },
    { label: 'Synergy Pods', href: '/ecosystem/synergy-pods' },
  ],
};

const MARKETS: Group = {
  label: 'Markets',
  activePrefix: '/deployable-markets|/community-asset-map|/landbank-relief-directory',
  items: [
    { label: 'Deployable Markets', href: '/deployable-markets' },
    { label: 'Community Asset Map', href: '/community-asset-map' },
    { label: 'Landbank + Relief', href: '/landbank-relief-directory' },
  ],
};

const CAPITAL: Group = {
  label: 'Capital',
  activePrefix: '/whitepaper|/partnership|/investor-portal',
  items: [
    { label: 'Whitepaper', href: '/whitepaper' },
    { label: 'Partnership', href: '/partnership' },
    { label: 'Investor Portal', href: '/investor-portal' },
  ],
};

const COUNCIL: Group = {
  label: 'Council',
  activePrefix: '/the-council|/field-notes',
  items: [
    { label: 'The Council', href: '/the-council' },
    { label: 'Field Notes', href: '/field-notes' },
  ],
};

const SLOTS: Slot[] = [
  { kind: 'group', group: ECOSYSTEM },
  { kind: 'group', group: MARKETS },
  { kind: 'group', group: CAPITAL },
  { kind: 'group', group: COUNCIL },
  { kind: 'link', label: 'Join', href: '/join' },
];

/* ─────────────────────────────────────────────
   Dropdown panel
───────────────────────────────────────────── */

function Dropdown({
  group,
  open,
  onClose,
}: {
  group: Group;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <div
      role="menu"
      aria-label={`${group.label} navigation`}
      style={{
        position: 'absolute',
        top: 'calc(100% + 10px)',
        left: '50%',
        transform: 'translateX(-50%)',
        minWidth: 240,
        background: 'rgba(8, 14, 26, 0.92)',
        backdropFilter: 'blur(32px) saturate(180%)',
        WebkitBackdropFilter: 'blur(32px) saturate(180%)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 14,
        padding: '6px 6px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.45)',
        zIndex: 10,
        opacity: open ? 1 : 0,
        pointerEvents: open ? 'auto' : 'none',
        transition: 'opacity 140ms ease',
      }}
    >
      {group.items.map((it) => (
        <AppLink
          key={it.href}
          href={it.href}
          role="menuitem"
          onClick={onClose}
          style={{
            display: 'block',
            padding: '9px 14px',
            fontSize: 13,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.88)',
            textDecoration: 'none',
            borderRadius: 8,
            fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
            transition: 'background 120ms ease, color 120ms ease',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.background =
              'rgba(3,51,255,0.16)';
            (e.currentTarget as HTMLAnchorElement).style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
            (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.88)';
          }}
        >
          {it.label}
        </AppLink>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   GlobalNav
───────────────────────────────────────────── */

const pillBtn: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  height: 34,
  padding: '0 12px',
  borderRadius: 999,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: '0.01em',
  fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
  color: 'rgba(255,255,255,0.84)',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
};

export function GlobalNav() {
  const pathname = usePathname() || '/';
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  const onOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setOpenIdx(null);
    }
  }, []);
  useEffect(() => {
    if (openIdx !== null) {
      document.addEventListener('mousedown', onOutside);
      return () => document.removeEventListener('mousedown', onOutside);
    }
  }, [openIdx, onOutside]);

  // Close drawer + dropdown on route change
  useEffect(() => {
    setDrawerOpen(false);
    setOpenIdx(null);
  }, [pathname]);

  function isActiveLink(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  }
  function isActiveGroup(g: Group): boolean {
    return g.activePrefix.split('|').some((p) => pathname.startsWith(p));
  }

  const enter = (i: number) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenIdx(i);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpenIdx(null), 180);
  };

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 800,
          display: 'flex',
          justifyContent: 'center',
          paddingTop: 20,
          paddingLeft: 14,
          paddingRight: 14,
          pointerEvents: 'none',
        }}
      >
        <nav
          ref={containerRef}
          aria-label="Global navigation"
          style={{
            width: '100%',
            maxWidth: 1100,
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingLeft: 12,
            paddingRight: 12,
            gap: 4,
            background: 'rgba(8, 14, 26, 0.66)',
            backdropFilter: 'blur(28px) saturate(160%)',
            WebkitBackdropFilter: 'blur(28px) saturate(160%)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 28,
            pointerEvents: 'auto',
          }}
        >
          {/* Left — CO mark only (no wordmark text) */}
          <AppLink
            href="/"
            aria-label="COHESION home"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: 999,
              color: '#FFF',
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <CoMarkSvg height={24} />
          </AppLink>

          {/* Center — desktop nav (≥768px) */}
          <div
            className="nav-desktop"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 0,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            {SLOTS.map((slot, i) => {
              if (slot.kind === 'link') {
                const active = isActiveLink(slot.href);
                return (
                  <AppLink
                    key={slot.label}
                    href={slot.href}
                    style={{
                      ...pillBtn,
                      color: active ? '#FFFFFF' : 'rgba(255,255,255,0.84)',
                      background: active ? 'rgba(3,51,255,0.18)' : 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) (e.currentTarget as HTMLElement).style.color = '#FFFFFF';
                    }}
                    onMouseLeave={(e) => {
                      if (!active)
                        (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.84)';
                    }}
                  >
                    {slot.label}
                  </AppLink>
                );
              }
              const g = slot.group;
              const active = isActiveGroup(g);
              const open = openIdx === i;
              return (
                <div
                  key={g.label}
                  style={{ position: 'relative' }}
                  onMouseEnter={() => enter(i)}
                  onMouseLeave={leave}
                >
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={() => setOpenIdx(open ? null : i)}
                    style={{
                      ...pillBtn,
                      color: active || open ? '#FFFFFF' : 'rgba(255,255,255,0.84)',
                      background: active ? 'rgba(3,51,255,0.18)' : 'transparent',
                    }}
                  >
                    {g.label}
                    <svg
                      width="10"
                      height="6"
                      viewBox="0 0 10 6"
                      fill="none"
                      aria-hidden
                      style={{
                        transition: 'transform 180ms ease',
                        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                        opacity: 0.7,
                      }}
                    >
                      <path
                        d="M1 1L5 5L9 1"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <Dropdown group={g} open={open} onClose={() => setOpenIdx(null)} />
                </div>
              );
            })}
          </div>

          {/* Right — Holo CO-mark 3D slot (always present) + mobile hamburger */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexShrink: 0,
            }}
          >
            <div
              id="holo-co-mark-slot"
              aria-hidden
              style={{
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              {/* v0.20 — 2D mark; 3D half-orb header mark retired */}
              <img
                src="/logo/co-mark.svg"
                alt=""
                style={{ width: 26, height: 'auto', display: 'block', filter: 'invert(1)' }}
              />
            </div>
            <button
              type="button"
              className="nav-mobile-btn"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              style={{
                width: 40,
                height: 40,
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                cursor: 'pointer',
                color: '#FFF',
              }}
            >
              <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden>
                <path
                  d="M1 1H17M1 7H17M1 13H17"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Responsive: hide desktop nav, show hamburger on small screens */}
      <style jsx global>{`
        @media (max-width: 880px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-btn { display: inline-flex !important; }
        }
      `}</style>
    </>
  );
}
