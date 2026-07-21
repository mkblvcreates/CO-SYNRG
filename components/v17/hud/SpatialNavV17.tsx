/**
 * COHESION SYNERGY v0.24 — Spatial Nav (9 COHZN carriers, circular HUD)
 *
 * Left: COHESION mark / home. The nine canonical COHZN carrier glyphs are
 * arranged as a circular HUD/HUB formation around the 3D CO-mark — visionOS
 * style embossed circular buttons gathered in a ring rather than a top pill
 * rail. Each button still drives the same card-select behavior as before
 * (setActiveCard + camera dolly to the matching perspective); several
 * carriers map onto the same underlying deck panel where the 9-carrier
 * taxonomy and the 6-panel deck model don't have a 1:1 correspondence —
 * clicking any of them opens that panel's card.
 *
 * Desktop: 9 buttons in a ring, radius responsive to viewport width.
 * Mobile (<768px): collapses to a single "Menu" toggle + slide-down list,
 * matching HeaderNavV17's pattern.
 */
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { panelById } from '@/lib/v17/deck';
import { perspectiveById } from '@/lib/v16/perspectives';
import { CARRIERS } from '@/lib/v17/carriers';
import { HeaderCoMarkV17 } from '@/components/v17/hud/HeaderCoMarkV17';

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";

function NavGlyph({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden style={{ width: 20, height: 20, objectFit: 'contain' }} />
  );
}

export function SpatialNavV17() {
  const router = useRouter();
  const phase = useWorld((s) => s.phase);
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const setActiveCard = useWorld((s) => s.setActiveCard);
  const setProgress = useWorld((s) => s.setProgress);
  const setTransitioning = useWorld((s) => s.setTransitioning);
  const activeCard = useWorld((s) => s.activeCard);
  const [isCompact, setIsCompact] = useState(false);
  const [ringRadius, setRingRadius] = useState(260);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Transient tactile "pressed" state per glyph button — visionOS-style
  // emboss that depresses on touch/click, independent of the selected
  // (active) card state. Haptic feedback + an AR variant are planned as
  // later work; this is the visual foundation for that.
  const [pressedId, setPressedId] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setIsCompact(w < 768);
      // Ring must stay clear of viewport edges at any desktop width —
      // scales down between the 768px breakpoint and ~1280px.
      setRingRadius(Math.max(160, Math.min(260, w * 0.24)));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // The MENU (ring / mobile drawer) deliberately excludes 'intro' — it
  // only appears once the sigil → proof architecture → full-building
  // scroll journey completes and hands off to click-driven exploration
  // (see ScrollClock.tsx). The brand HEADER, by contrast, is page chrome
  // and stays up from the moment you enter the world, journey included.
  // ...and the menu also steps aside during the Proof Architecture
  // excursion (proofActive) — its scroll-through + layer card own the
  // screen until "Return to Overview" brings the menu back.
  const proofActive = useWorld((s) => s.proofActive);
  const visible =
    enteredWorld &&
    !proofActive &&
    (phase === 'exploration' ||
      phase === 'focused_card' ||
      phase === 'cta');
  const headerVisible = visible || (enteredWorld && phase === 'intro');

  const openCard = (target: string) => {
    const p = panelById(target);
    if (!p) return;
    const persp = perspectiveById(p.perspectiveId);
    setMobileOpen(false);
    // Let the camera dolly start first, then let the card materialize once
    // it's had time to settle — a beat change reads as one coordinated
    // move (camera delivers you, then the panel appears) instead of the
    // camera glide and the card fade racing each other from the same tick.
    if (persp) {
      setProgress(persp.progress);
      setTransitioning(true);
      window.setTimeout(() => {
        setActiveCard(target);
        setTransitioning(false);
      }, 280);
    } else {
      setActiveCard(target);
    }
  };

  return (
    <AnimatePresence>
      {headerVisible && (
        <>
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
            {/* Brand header — rotating 3D CO-mark + Helvetica wordmark.
                Routes back to the entry page, not to a deck card. */}
            <button
              onClick={() => router.push('/')}
              aria-label="Back to entry page"
              style={{
                pointerEvents: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'transparent',
                border: 'none',
                color: '#1E1E1E',
                cursor: 'pointer',
                padding: '2px 6px',
              }}
            >
              <HeaderCoMarkV17 size={40} label="COHESION mark" speed={0.5} halo={false} />
              <span
                style={{
                  fontFamily: HELV,
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                }}
              >
                COHESION SYNERGY
              </span>
            </button>

            {/* Mobile — the nine glyphs form an app dock along the bottom,
                iOS-style (SpatialOS retina logic): frosted circular icons
                with tiny labels, subtle pulsing glow. Appears only in
                exploration — the 3D corridor discs "became" these. */}
            {visible && isCompact && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'fixed',
                  bottom: 14,
                  left: 8,
                  right: 8,
                  zIndex: 40,
                  pointerEvents: 'auto',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '10px 14px',
                }}
              >
                <style
                  dangerouslySetInnerHTML={{
                    __html: `@keyframes dock-pulse { 0%, 100% { box-shadow: 0 0 6px rgba(3,51,255,0.10), 0 6px 14px -8px rgba(30,30,30,0.3); } 50% { box-shadow: 0 0 18px rgba(3,51,255,0.32), 0 6px 14px -8px rgba(30,30,30,0.3); } }`,
                  }}
                />
                {CARRIERS.map((c, i) => {
                  const isActive = activeCard === c.target;
                  return (
                    <button
                      key={c.id}
                      onClick={() => openCard(c.target)}
                      aria-label={c.label}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        WebkitTapHighlightColor: 'transparent',
                      }}
                    >
                      <span
                        aria-hidden
                        style={{
                          display: 'grid',
                          placeItems: 'center',
                          width: 46,
                          height: 46,
                          borderRadius: 14,
                          background: isActive ? 'rgba(3,51,255,0.14)' : 'rgba(255,255,255,0.78)',
                          backdropFilter: 'blur(18px) saturate(170%)',
                          WebkitBackdropFilter: 'blur(18px) saturate(170%)',
                          border: isActive
                            ? '1px solid rgba(3,51,255,0.45)'
                            : '1px solid rgba(255,255,255,0.7)',
                          animation: `dock-pulse 3.2s ease-in-out ${i * 0.22}s infinite`,
                        }}
                      >
                        <NavGlyph src={c.glyph} />
                      </span>
                      <span
                        style={{
                          fontFamily: 'ui-monospace, Menlo, monospace',
                          fontSize: 7,
                          letterSpacing: 0.8,
                          textTransform: 'uppercase',
                          color: isActive ? '#0333FF' : 'rgba(30,30,30,0.6)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </motion.nav>

          {/* Circular HUD ring — nine carrier glyphs gathered around the
              3D CO-mark, desktop only, exploration only (never during the
              intro journey). Centered near where the mark sits on screen
              across the camera's arrival/exploration beats. */}
          {visible && !isCompact && (
            <div
              aria-label="Spatial navigation glyphs"
              style={{
                position: 'fixed',
                top: '40%',
                left: '50%',
                width: 0,
                height: 0,
                zIndex: 40,
                pointerEvents: 'none',
              }}
            >
              {CARRIERS.map((c, i) => {
                const angle = (i / CARRIERS.length) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * ringRadius;
                const y = Math.sin(angle) * ringRadius;
                const isActive = activeCard === c.target;
                const isPressed = pressedId === c.id;
                return (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1, x, y }}
                    transition={{ duration: 0.6, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      transform: 'translate(-50%, -50%)',
                      pointerEvents: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    {/* Independent circular glyph button — emboss shadow
                        reads raised at rest, inverts to inset + scale-down
                        on press for a tactile depress feel. */}
                    <button
                      onClick={() => openCard(c.target)}
                      onPointerDown={() => setPressedId(c.id)}
                      onPointerUp={() => setPressedId(null)}
                      onPointerLeave={() => setPressedId((p) => (p === c.id ? null : p))}
                      onPointerCancel={() => setPressedId(null)}
                      title={c.label}
                      aria-label={c.label}
                      style={{
                        display: 'grid',
                        placeItems: 'center',
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        background: isActive
                          ? 'rgba(3,51,255,0.12)'
                          : 'rgba(255,255,255,0.72)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: isActive
                          ? '1px solid rgba(3,51,255,0.4)'
                          : '1px solid rgba(255,255,255,0.7)',
                        boxShadow: isPressed
                          ? 'inset 2px 3px 6px rgba(30,30,30,0.20), inset -2px -2px 5px rgba(255,255,255,0.6)'
                          : isActive
                            ? '0 0 0 3px rgba(3,51,255,0.08), 2px 3px 8px -3px rgba(30,30,30,0.30), -2px -2px 6px rgba(255,255,255,0.55)'
                            : '3px 4px 10px -3px rgba(30,30,30,0.30), -2px -2px 6px rgba(255,255,255,0.6), 0 10px 22px -12px rgba(30,30,30,0.35)',
                        color: isActive ? '#0333FF' : '#1E1E1E',
                        cursor: 'pointer',
                        transform: isPressed ? 'scale(0.90)' : 'scale(1)',
                        transition: 'transform 150ms cubic-bezier(0.22,1,0.36,1), box-shadow 150ms ease, background 220ms ease, border-color 220ms ease',
                        WebkitTapHighlightColor: 'transparent',
                      }}
                    >
                      <NavGlyph src={c.glyph} />
                    </button>
                    <span
                      style={{
                        fontFamily: 'ui-monospace, Menlo, monospace',
                        fontSize: 9,
                        letterSpacing: 1.5,
                        textTransform: 'uppercase',
                        color: isActive ? '#0333FF' : 'rgba(30,30,30,0.55)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {c.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}
