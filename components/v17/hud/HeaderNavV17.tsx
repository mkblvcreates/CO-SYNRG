/**
 * COHESION SYNERGY v0.18 — Unified Header Nav (flat + world)
 *
 * v0.18 retina restoration: Archivo display type, .glass-tight
 * frosted pill for the nav rail and dropdowns, mono RESERVED for the
 * tiny instrument badge ("DECK LAYER · v0.18") on the wordmark.
 *
 * One header, two contexts:
 *   • On the flat home (/):  top-level item scrolls to its deck section,
 *                            submenu items navigate to a flat route.
 *   • On /world:             top-level item dollies the camera to the
 *                            matching perspective and mounts the deck
 *                            card overlay; submenu items navigate out
 *                            to the matching flat route.
 *
 * NO localStorage / sessionStorage / cookies. Module-scoped + React state only.
 * 9 orbs canonical — this file does not touch orb count.
 * "SYNERGY" spelled in full everywhere.
 */
'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { panelById } from '@/lib/v17/deck';
import { perspectiveById } from '@/lib/v16/perspectives';
import { HeaderCoMarkV17 } from '@/components/v17/hud/HeaderCoMarkV17';

export interface HeaderNavV17Props {
  /** 'flat' on /, 'world' on /world. Controls click behaviour. */
  context: 'flat' | 'world';
}

interface NavItem {
  id: string;
  label: string;
  /** Anchor id used on the flat home for scroll-to-section */
  flatAnchor: string;
  /** Direct flat route for submenu landing */
  flatRoute: string;
  sub: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'wellness-civic',
    label: 'Cohesion',
    flatAnchor: 'panel-wellness-civic',
    flatRoute: '/ecosystem/synergy-hubs',
    sub: [
      { label: 'Wellness Spine', href: '/ecosystem/synergy-hubs' },
      { label: 'Civic Layer', href: '/ecosystem/synergy-hubs' },
      { label: 'Community Asset Map', href: '/community-asset-map' },
    ],
  },
  {
    id: 'strategic-scope',
    label: 'Scope',
    flatAnchor: 'panel-strategic-scope',
    flatRoute: '/whitepaper',
    sub: [
      { label: 'Architecture', href: '/whitepaper' },
      { label: 'Frameworks', href: '/whitepaper' },
      { label: 'Deployable Markets', href: '/deployable-markets' },
    ],
  },
  {
    id: 'capital-spine',
    label: 'Capital',
    flatAnchor: 'panel-capital-spine',
    flatRoute: '/investor-portal',
    sub: [
      { label: 'Investor Portal', href: '/investor-portal' },
      { label: 'Capital Sources', href: '/investor-portal#sources' },
      { label: 'Uses + Stewardship', href: '/investor-portal#uses' },
    ],
  },
  {
    id: 'operating-spine',
    label: 'Spine',
    flatAnchor: 'panel-operating-spine',
    flatRoute: '/ecosystem/synergy-hubs',
    sub: [
      { label: 'Synergy Hubs', href: '/ecosystem/synergy-hubs' },
      { label: 'WEL Stations', href: '/ecosystem/synergy-pods' },
      { label: 'ORBITL Stack', href: '/ecosystem/colabs-synrg-tech' },
    ],
  },
  {
    id: 'community-benefit',
    label: 'Community',
    flatAnchor: 'panel-community-benefit',
    flatRoute: '/community-asset-map',
    sub: [
      { label: 'Asset Map', href: '/community-asset-map' },
      { label: 'Field Notes', href: '/field-notes' },
      { label: 'Calibration', href: '/calibration' },
    ],
  },
  {
    id: 'partner-readiness',
    label: 'Partners',
    flatAnchor: 'panel-partner-readiness',
    flatRoute: '/investor-portal',
    sub: [
      { label: 'Investor Portal', href: '/investor-portal' },
      { label: 'Architecture', href: '/whitepaper' },
      { label: 'Field Notes', href: '/field-notes' },
    ],
  },
];

// Retina type stack — Helvetica Neue display, Apple feel
const RETINA_STACK =
  '"Helvetica Neue", HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif';
const MONO_STACK = 'ui-monospace, "SF Mono", Menlo, monospace';

export function HeaderNavV17({ context }: HeaderNavV17Props) {
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  const setActiveCard = useWorld((s) => s.setActiveCard);
  const setProgress = useWorld((s) => s.setProgress);
  const activeCard = useWorld((s) => s.activeCard);
  const enteredWorld = useWorld((s) => s.enteredWorld);

  // On /world, suppress the header until the passcode gate is cleared
  // so it does not float over the LoadingRitual. On the flat home (/)
  // the header is always visible.
  const shouldRender = context === 'flat' || enteredWorld;

  useEffect(() => {
    const update = () => setIsCompact(window.innerWidth < 980);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Close submenu when active card changes (world)
  useEffect(() => {
    setOpenSub(null);
  }, [activeCard]);

  const openTopLevel = (id: string) => {
    if (context === 'world') {
      const p = panelById(id);
      if (!p) return;
      const persp = perspectiveById(p.perspectiveId);
      if (persp) setProgress(persp.progress);
      setActiveCard(id);
      return;
    }
    // flat
    const el = document.getElementById(`panel-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const wordmarkClick = () => {
    if (context === 'world') {
      setActiveCard('cover');
      const persp = perspectiveById('arrival');
      if (persp) setProgress(persp.progress);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const headerStyle: React.CSSProperties = useMemo(
    () => ({
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 50,
      padding: isCompact ? '12px 16px' : '16px 28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 18,
      background:
        'linear-gradient(to bottom, rgba(255,255,255,0.86) 0%, rgba(255,255,255,0.5) 60%, rgba(255,255,255,0) 100%)',
      backdropFilter: 'blur(10px) saturate(160%)',
      WebkitBackdropFilter: 'blur(10px) saturate(160%)',
      pointerEvents: 'none',
    }),
    [isCompact]
  );

  if (!shouldRender) return null;

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Cohesion Synergy navigation"
      style={headerStyle}
    >
      {/* ===== LEFT: 3D CO-mark + retina wordmark ===== */}
      <button
        type="button"
        onClick={wordmarkClick}
        aria-label="COHESION home"
        style={{
          pointerEvents: 'auto',
          background: 'transparent',
          border: 'none',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          cursor: 'pointer',
          color: '#1E1E1E',
        }}
      >
        <HeaderCoMarkV17 size={isCompact ? 32 : 40} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 4,
            lineHeight: 1,
          }}
        >
          {/* SYNERGY suffix — sigil supplies COHESION */}
          <span
            style={{
              fontFamily: RETINA_STACK,
              fontSize: isCompact ? 14 : 15,
              fontWeight: 500,
              letterSpacing: '0.02em',
              color: '#1E1E1E',
            }}
          >
            SYNERGY
          </span>
          {/* Instrument badge — mono is intentional here (tiny data chip) */}
          <span
            style={{
              fontFamily: MONO_STACK,
              fontSize: 9,
              letterSpacing: 3,
              color: '#0333FF',
              textTransform: 'uppercase',
              fontWeight: 500,
            }}
          >
            {context === 'world' ? 'Spatial Layer · v0.19' : 'Deck Layer · v0.19'}
          </span>
        </div>
      </button>

      {/* ===== RIGHT: nav (desktop) or burger (compact) ===== */}
      {!isCompact ? (
        <nav
          aria-label="Primary"
          className="glass-tight"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            pointerEvents: 'auto',
            borderRadius: 999,
            padding: '5px 6px',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeCard === item.id;
            const isOpen = openSub === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setOpenSub(item.id)}
                onMouseLeave={() => setOpenSub((s) => (s === item.id ? null : s))}
                style={{ position: 'relative' }}
              >
                <button
                  type="button"
                  onClick={() => openTopLevel(item.id)}
                  onFocus={() => setOpenSub(item.id)}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  style={{
                    background: isActive
                      ? 'rgba(3,51,255,0.08)'
                      : 'transparent',
                    border: '1px solid transparent',
                    borderColor: isActive
                      ? 'rgba(3,51,255,0.28)'
                      : 'transparent',
                    color: isActive ? '#0333FF' : '#1E1E1E',
                    letterSpacing: '-0.005em',
                    fontSize: 14,
                    fontWeight: 500,
                    fontFamily: RETINA_STACK,
                    padding: '10px 18px',
                    cursor: 'pointer',
                    borderRadius: 999,
                    transition: 'all 220ms cubic-bezier(0.22,1,0.36,1)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {item.label}
                  <span
                    aria-hidden
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: '50%',
                      background: isOpen ? '#0333FF' : 'rgba(30,30,30,0.32)',
                      transition: 'background 200ms ease',
                    }}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.ul
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="glass-tight"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 10px)',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        listStyle: 'none',
                        margin: 0,
                        padding: 10,
                        minWidth: 240,
                        borderRadius: 14,
                        boxShadow:
                          '0 24px 60px rgba(43,43,43,0.10), inset 0 1px 0 rgba(43,43,43,0.03)',
                      }}
                    >
                      {/* Corner registration — soft dots, circular format */}
                      <span
                        aria-hidden
                        style={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: '#0333FF',
                          opacity: 0.4,
                        }}
                      />
                      <span
                        aria-hidden
                        style={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: '#0333FF',
                          opacity: 0.4,
                        }}
                      />
                      {item.sub.map((s) => (
                        <li key={s.label}>
                          <Link
                            href={s.href}
                            onClick={() => setOpenSub(null)}
                            style={{
                              display: 'block',
                              padding: '11px 14px',
                              fontFamily: RETINA_STACK,
                              fontSize: 14,
                              fontWeight: 500,
                              letterSpacing: '-0.005em',
                              color: '#1E1E1E',
                              textDecoration: 'none',
                              borderRadius: 8,
                              transition: 'background 180ms ease, color 180ms ease',
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLAnchorElement).style.background =
                                'rgba(3,51,255,0.08)';
                              (e.currentTarget as HTMLAnchorElement).style.color = '#0333FF';
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLAnchorElement).style.background =
                                'transparent';
                              (e.currentTarget as HTMLAnchorElement).style.color = '#1E1E1E';
                            }}
                          >
                            {s.label}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Context switcher */}
          {context === 'flat' ? (
            <Link
              href="/world/"
              style={{
                marginLeft: 6,
                padding: '10px 18px',
                background:
                  '#0333FF',
                border: '1px solid rgba(74,166,255,0.36)',
                borderRadius: 999,
                fontFamily: RETINA_STACK,
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: '-0.005em',
                color: '#ffffff',
                textDecoration: 'none',
              }}
            >
              Enter World
            </Link>
          ) : (
            <Link
              href="/"
              style={{
                marginLeft: 6,
                padding: '10px 18px',
                background: '#FFFFFF',
                border: '1px solid rgba(43,43,43,0.20)',
                borderRadius: 999,
                fontFamily: RETINA_STACK,
                fontSize: 14,
                fontWeight: 500,
                letterSpacing: '-0.005em',
                color: '#1E1E1E',
                textDecoration: 'none',
              }}
            >
              Flat Deck
            </Link>
          )}
        </nav>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="glass-tight"
            style={{
              pointerEvents: 'auto',
              color: '#1E1E1E',
              padding: '10px 16px',
              borderRadius: 999,
              cursor: 'pointer',
              fontFamily: RETINA_STACK,
              fontSize: 14,
              fontWeight: 500,
              border: 'none',
            }}
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-tight"
                style={{
                  position: 'fixed',
                  top: 70,
                  left: 12,
                  right: 12,
                  zIndex: 60,
                  pointerEvents: 'auto',
                  borderRadius: 16,
                  padding: 10,
                  maxHeight: '80vh',
                  overflowY: 'auto',
                }}
              >
                {NAV_ITEMS.map((item) => (
                  <div key={item.id} style={{ padding: 4 }}>
                    <button
                      type="button"
                      onClick={() => {
                        openTopLevel(item.id);
                        setMobileOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: '1px solid rgba(43,43,43,0.16)',
                        color: '#1E1E1E',
                        padding: '13px 16px',
                        fontFamily: RETINA_STACK,
                        fontSize: 16,
                        fontWeight: 600,
                        letterSpacing: '-0.01em',
                        borderRadius: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {item.label}
                    </button>
                    <ul
                      style={{
                        listStyle: 'none',
                        margin: '4px 0 10px',
                        padding: '0 6px',
                      }}
                    >
                      {item.sub.map((s) => (
                        <li key={s.label}>
                          <Link
                            href={s.href}
                            onClick={() => setMobileOpen(false)}
                            style={{
                              display: 'block',
                              padding: '9px 12px',
                              fontFamily: RETINA_STACK,
                              fontSize: 14,
                              fontWeight: 400,
                              color: 'rgba(30,30,30,0.62)',
                              textDecoration: 'none',
                            }}
                          >
                            ↳ {s.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Link
                  href={context === 'flat' ? '/world' : '/'}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    marginTop: 8,
                    padding: '13px 16px',
                    background:
                      '#0333FF',
                    border: '1px solid rgba(74,166,255,0.36)',
                    color: '#ffffff',
                    fontFamily: RETINA_STACK,
                    fontSize: 15,
                    fontWeight: 600,
                    letterSpacing: '-0.005em',
                    textDecoration: 'none',
                    borderRadius: 12,
                  }}
                >
                  {context === 'flat' ? 'Enter World' : 'Flat Deck'}
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.header>
  );
}
