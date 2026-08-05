/**
 * COHESION SYNERGY v0.26 — Unified Header Nav (flat + world)
 *
 * The ONE menu for every flat route. Mounted globally from app/layout.tsx
 * (inside NotWorldRoute, so it's suppressed on /, /world, /standard,
 * /whitepaper — those either don't need it or mount their own copy
 * already).
 *
 * v0.26 — the separate flat destination pages (investor-portal,
 * ecosystem/*, etc.) were retired; /standard is the single build now, so
 * the dropdown submenus that used to link out to them are gone too. Each
 * top-level item is a single click straight to its deck section.
 *
 * One header, two contexts:
 *   • flat: click scrolls to the item's deck section when the deck panels
 *     exist on the current page (/standard, /whitepaper); on any other
 *     flat route those panels don't exist, so it falls back to
 *     navigating to /standard instead of silently doing nothing.
 *   • world: click dollies the camera to the matching perspective and
 *     mounts the deck card overlay.
 *
 * NO localStorage / sessionStorage / cookies. Module-scoped + React state only.
 * 9 orbs canonical — this file does not touch orb count.
 * "SYNERGY" spelled in full everywhere.
 */
'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { panelById } from '@/lib/v17/deck';
import { perspectiveById } from '@/lib/v16/perspectives';
import { HeaderCoMarkV17 } from '@/components/v17/hud/HeaderCoMarkV17';
import { scrollToTarget } from '@/lib/v17/lenisInstance';

export interface HeaderNavV17Props {
  /** 'flat' on /, 'world' on /world. Controls click behaviour. */
  context: 'flat' | 'world';
}

interface NavItem {
  id: string;
  label: string;
  /** Anchor id used on the flat home for scroll-to-section */
  flatAnchor: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'wellness-civic', label: 'Cohesion', flatAnchor: 'panel-wellness-civic' },
  { id: 'strategic-scope', label: 'Scope', flatAnchor: 'panel-strategic-scope' },
  { id: 'capital-spine', label: 'Capital', flatAnchor: 'panel-capital-spine' },
  { id: 'operating-spine', label: 'Spine', flatAnchor: 'panel-operating-spine' },
  { id: 'community-benefit', label: 'Community', flatAnchor: 'panel-community-benefit' },
  { id: 'partner-readiness', label: 'Partners', flatAnchor: 'panel-partner-readiness' },
];

// Retina type stack — Helvetica Neue display, Apple feel
const RETINA_STACK =
  '"Helvetica Neue", HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif';
const MONO_STACK = 'ui-monospace, "SF Mono", Menlo, monospace';

export function HeaderNavV17({ context }: HeaderNavV17Props) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [showMark, setShowMark] = useState(false);

  const setActiveCard = useWorld((s) => s.setActiveCard);
  const setProgress = useWorld((s) => s.setProgress);
  const activeCard = useWorld((s) => s.activeCard);
  const enteredWorld = useWorld((s) => s.enteredWorld);

  // On /world, suppress the header until the passcode gate is cleared
  // so it does not float over the LoadingRitual. On the flat home (/)
  // the header is always visible.
  const shouldRender = context === 'flat' || enteredWorld;

  useEffect(() => {
    // Stagger the 3D mark's R3F/WebGL2 canvas mount slightly after first
    // paint so it doesn't initialize in the same tick as another WebGL
    // context on the page (e.g. LivingVeilCanvas's WebGL1 context on
    // /standard) — mounting both at once was observed to starve the
    // other canvas, leaving it rendering a blank frame. Same fix already
    // applied to EntryGate's loader mark.
    const t = setTimeout(() => setShowMark(true), 180);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const update = () => setIsCompact(window.innerWidth < 980);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const openTopLevel = (id: string) => {
    if (context === 'world') {
      const p = panelById(id);
      if (!p) return;
      const persp = perspectiveById(p.perspectiveId);
      if (persp) setProgress(persp.progress);
      setActiveCard(id);
      return;
    }
    // flat — Lenis owns scroll on this route, native scrollIntoView is a no-op.
    // The deck panel sections only exist on /standard and /whitepaper — on
    // any other flat route (this menu is now global) there's nothing to
    // scroll to, so fall back to navigating there instead of doing nothing.
    const el = document.getElementById(`panel-${id}`);
    if (el) {
      scrollToTarget(el);
    } else {
      router.push('/standard');
    }
  };

  const wordmarkClick = () => {
    if (context === 'world') {
      setActiveCard('cover');
      const persp = perspectiveById('arrival');
      if (persp) setProgress(persp.progress);
    } else if (!document.getElementById('panel-wellness-civic')) {
      router.push('/standard');
    } else {
      scrollToTarget(0);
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
        {showMark ? (
          <HeaderCoMarkV17 size={isCompact ? 32 : 40} />
        ) : (
          <div style={{ width: isCompact ? 32 : 40, height: isCompact ? 32 : 40, flexShrink: 0 }} />
        )}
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
            {context === 'world' ? 'Spatial Layer · v0.19' : 'Pre Seed · v0.19'}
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
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openTopLevel(item.id)}
                style={{
                  background: isActive ? 'rgba(3,51,255,0.08)' : 'transparent',
                  border: '1px solid transparent',
                  borderColor: isActive ? 'rgba(3,51,255,0.28)' : 'transparent',
                  color: isActive ? '#0333FF' : '#1E1E1E',
                  letterSpacing: '-0.005em',
                  fontSize: 14,
                  fontWeight: 500,
                  fontFamily: RETINA_STACK,
                  padding: '10px 18px',
                  cursor: 'pointer',
                  borderRadius: 999,
                  transition: 'all 220ms cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                {item.label}
              </button>
            );
          })}

          {/* Context switcher */}
          {context === 'flat' ? (
            <Link
              href="/standard/"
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
              Learn More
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
                  background: 'rgba(255,255,255,0.96)',
                  backdropFilter: 'blur(40px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                  boxShadow: '0 30px 80px rgba(43,43,43,0.20)',
                }}
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = activeCard === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        openTopLevel(item.id);
                        setMobileOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: isActive ? 'rgba(3,51,255,0.08)' : 'transparent',
                        border: isActive
                          ? '1px solid rgba(3,51,255,0.3)'
                          : '1px solid rgba(43,43,43,0.16)',
                        color: isActive ? '#0333FF' : '#1E1E1E',
                        padding: '13px 16px',
                        fontFamily: RETINA_STACK,
                        fontSize: 16,
                        fontWeight: 600,
                        letterSpacing: '-0.01em',
                        borderRadius: 12,
                        cursor: 'pointer',
                        marginBottom: 4,
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <Link
                  href={context === 'flat' ? '/standard' : '/'}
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
                  {context === 'flat' ? 'Learn More' : 'Flat Deck'}
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.header>
  );
}
