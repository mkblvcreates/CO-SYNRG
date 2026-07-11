/**
 * COHESION SYNERGY v0.23 — Spatial Nav (deck panel ids)
 *
 * Left: COHESION mark. Right: deck panels as circular icon sigils, matching
 * the "Nine sigils" reactive-circle pattern from the flat deck reference —
 * a light frosted circle per item, tap to expand the matching card.
 * Clicking a sigil fires setActiveCard with the deck panel id and dollies
 * the camera to the matching perspective (unchanged — the sigils are a
 * visual restyle of the existing behavior, not a new interaction).
 *
 * Desktop: row of circular sigil buttons. Mobile (<768px): collapses to a
 * single "Menu" toggle + slide-down list, matching HeaderNavV17's pattern.
 */
'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { panelById } from '@/lib/v17/deck';
import { perspectiveById } from '@/lib/v16/perspectives';

// Order matches deck reading order, skipping the cover (panel 0)
const NAV_IDS = [
  'wellness-civic',
  'strategic-scope',
  'capital-spine',
  'operating-spine',
  'community-benefit',
  'partner-readiness',
];

const NAV_LABELS: Record<string, string> = {
  'wellness-civic': 'Cohesion',
  'strategic-scope': 'Scope',
  'capital-spine': 'Capital',
  'operating-spine': 'Spine',
  'community-benefit': 'Community',
  'partner-readiness': 'Partners',
};

// Abstract line-sigils, one per nav item — thin-stroke geometry rather than
// literal pictograms, matching the reference deck's WEL9 sigil badges.
const NAV_ICONS: Record<string, React.ReactNode> = {
  'wellness-civic': (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="9.5" cy="12" r="6" />
      <circle cx="14.5" cy="12" r="6" />
    </svg>
  ),
  'strategic-scope': (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  ),
  'capital-spine': (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M6 18v-4M12 18V9M18 18V5" strokeLinecap="round" />
    </svg>
  ),
  'operating-spine': (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M12 3v18" strokeLinecap="round" />
      <circle cx="12" cy="6" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  'community-benefit': (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="8.5" cy="9" r="3" />
      <circle cx="15.5" cy="9" r="3" />
      <path d="M3 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M9.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
    </svg>
  ),
  'partner-readiness': (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </svg>
  ),
};

export function SpatialNavV17() {
  const phase = useWorld((s) => s.phase);
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const setActiveCard = useWorld((s) => s.setActiveCard);
  const setProgress = useWorld((s) => s.setProgress);
  const activeCard = useWorld((s) => s.activeCard);
  const [isCompact, setIsCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const update = () => setIsCompact(window.innerWidth < 768);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const visible =
    enteredWorld &&
    (phase === 'intro' ||
      phase === 'exploration' ||
      phase === 'focused_card' ||
      phase === 'cta');

  const openCard = (id: string) => {
    const p = panelById(id);
    if (!p) return;
    const persp = perspectiveById(p.perspectiveId);
    if (persp) setProgress(persp.progress);
    setActiveCard(id);
    setMobileOpen(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.55 }}
          aria-label="Spatial navigation"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 40,
            padding: '16px 26px',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 16,
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.75), rgba(255,255,255,0))',
            pointerEvents: 'none',
          }}
        >
          <button
            onClick={() => openCard('cover')}
            aria-label="COHESION home"
            style={{
              pointerEvents: 'auto',
              background: 'transparent',
              border: 'none',
              color: '#1E1E1E',
              letterSpacing: 5,
              fontSize: 12,
              cursor: 'pointer',
              padding: '8px 10px',
              fontFamily: 'ui-monospace, Menlo, monospace',
              fontWeight: 500,
              textTransform: 'uppercase',
            }}
          >
            <span style={{ color: '#0333FF', marginRight: 10 }}>◆</span>
            COHESION · SYNERGY
          </button>

          {!isCompact ? (
            <ul
              className="glass-tight"
              style={{
                listStyle: 'none',
                margin: 0,
                padding: '8px 10px',
                display: 'flex',
                gap: 6,
                pointerEvents: 'auto',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                borderRadius: 999,
              }}
            >
              {NAV_IDS.map((id) => {
                const isActive = activeCard === id;
                return (
                  <li key={id}>
                    <button
                      onClick={() => openCard(id)}
                      title={NAV_LABELS[id]}
                      aria-label={NAV_LABELS[id]}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        background: 'transparent',
                        border: 'none',
                        padding: '4px 8px 2px',
                        cursor: 'pointer',
                      }}
                    >
                      <span
                        aria-hidden
                        style={{
                          display: 'grid',
                          placeItems: 'center',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: isActive
                            ? 'rgba(3,51,255,0.12)'
                            : 'rgba(255,255,255,0.7)',
                          border: isActive
                            ? '1px solid rgba(3,51,255,0.4)'
                            : '1px solid rgba(255,255,255,0.6)',
                          boxShadow: isActive
                            ? '0 0 0 3px rgba(3,51,255,0.08)'
                            : '0 6px 16px -8px rgba(30,30,30,0.25)',
                          color: isActive ? '#0333FF' : '#1E1E1E',
                          transition: 'all 220ms cubic-bezier(0.22,1,0.36,1)',
                        }}
                      >
                        {NAV_ICONS[id]}
                      </span>
                      <span
                        style={{
                          fontFamily: 'ui-monospace, Menlo, monospace',
                          fontSize: 9,
                          letterSpacing: 1.5,
                          textTransform: 'uppercase',
                          color: isActive ? '#0333FF' : 'rgba(30,30,30,0.55)',
                        }}
                      >
                        {NAV_LABELS[id]}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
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
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#1E1E1E',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {mobileOpen ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                  </svg>
                )}
              </button>
              <AnimatePresence>
                {mobileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    style={{
                      position: 'fixed',
                      top: 68,
                      left: 16,
                      right: 16,
                      zIndex: 45,
                      pointerEvents: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    {/* Each row is its own frosted card, same tone/opacity
                        as the desktop sigil circles — a small version of
                        the card it expands into, not a plain list row. */}
                    {NAV_IDS.map((id) => {
                      const isActive = activeCard === id;
                      return (
                        <button
                          key={id}
                          onClick={() => openCard(id)}
                          className="glass"
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 14,
                            background: isActive ? 'rgba(3,51,255,0.08)' : undefined,
                            border: isActive ? '1px solid rgba(3,51,255,0.3)' : undefined,
                            padding: '14px 16px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <span
                            aria-hidden
                            style={{
                              display: 'grid',
                              placeItems: 'center',
                              width: 38,
                              height: 38,
                              borderRadius: '50%',
                              background: isActive
                                ? 'rgba(3,51,255,0.12)'
                                : 'rgba(255,255,255,0.7)',
                              border: isActive
                                ? '1px solid rgba(3,51,255,0.4)'
                                : '1px solid rgba(255,255,255,0.6)',
                              boxShadow: '0 6px 16px -8px rgba(30,30,30,0.25)',
                              color: isActive ? '#0333FF' : '#1E1E1E',
                              flexShrink: 0,
                            }}
                          >
                            {NAV_ICONS[id]}
                          </span>
                          <span
                            style={{
                              fontFamily:
                                "'Helvetica Neue', HelveticaNeue, Helvetica, Arial, sans-serif",
                              fontSize: 15,
                              fontWeight: 600,
                              color: isActive ? '#0333FF' : '#1E1E1E',
                            }}
                          >
                            {NAV_LABELS[id]}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
