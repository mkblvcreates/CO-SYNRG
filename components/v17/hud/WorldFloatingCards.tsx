/**
 * COHESION SYNERGY v0.19c — Floating frosted-glass nav cards in world
 *
 * Nine cards anchored to the WEL9 constellation (canonical 9 orbs).
 * Positioned in a 2D ring around the viewport center — visually aligned
 * with the orb ring in the 3D scene. Each card is:
 *
 *   • white sheet at 72% opacity with backdrop blur
 *   • hairline graphite border (22px radius)
 *   • mono index + display label
 *   • click → navigates to the corresponding flat route
 *
 * No localStorage / sessionStorage / cookies. React state only. Fades
 * in after the audio gate is dismissed.
 */
'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { on } from '@/lib/spatial-bus';
import { AppLink as Link } from '@/lib/app-link';

interface CardData {
  no: string; // '00' .. '08'
  title: string;
  route: string;
  panelId?: string; // optional: open deck overlay if provided
}

// Ordered to match the PhotonOrbs ring — 9 canonical WEL9 stops.
const CARDS: CardData[] = [
  { no: '00', title: 'Welcome', route: '/', panelId: 'cover' },
  { no: '01', title: 'Cohesion', route: '/whitepaper/', panelId: 'wellness-civic' },
  { no: '02', title: 'Scope', route: '/deployable-markets/', panelId: 'strategic-scope' },
  { no: '03', title: 'Capital', route: '/investor-portal/', panelId: 'capital-spine' },
  { no: '04', title: 'Spine', route: '/ecosystem/wel/', panelId: 'operating-spine' },
  { no: '05', title: 'Assets', route: '/community-asset-map/' },
  { no: '06', title: 'Frameworks', route: '/ecosystem/wel9/' },
  { no: '07', title: 'Council', route: '/the-council/', panelId: 'community-benefit' },
  { no: '08', title: 'Field', route: '/field-notes/', panelId: 'partner-readiness' },
];

export function WorldFloatingCards() {
  const activeCard = useWorld((s) => s.activeCard);
  const setActiveCard = useWorld((s) => s.setActiveCard);
  const enteredWorld = useWorld((s) => s.enteredWorld);

  const [audioAcknowledged, setAudioAcknowledged] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Cards appear only after the audio gate is dismissed. The audio gate
  // fires `synerg:audio-toggle` on either the "Enter Silent" or "Enter
  // with Sound" click. No safety fallback — we don't want cards leaking
  // through the site gate or audio gate screens.
  useEffect(() => {
    const off = on('synerg:audio-toggle', () => setAudioAcknowledged(true));
    return () => { off(); };
  }, []);

  // Only show cards after the audio gate is dismissed (which is itself
  // shown only after the loading ritual completes). No deck overlay open.
  const visible = audioAcknowledged;
  if (activeCard) return null;
  // Suppress the `enteredWorld` unused-var warning — keep the import so
  // future beats can gate on it if needed.
  void enteredWorld;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          aria-label="World navigation cards"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 30,
          }}
        >
          {CARDS.map((c, i) => {
            // 9 positions around a ring, starting at 12 o'clock, clockwise.
            const angle = (i / CARDS.length) * Math.PI * 2 - Math.PI / 2;
            const rX = 'min(34vw, 380px)';
            const rY = 'min(32vh, 280px)';
            const dx = `calc(${Math.cos(angle).toFixed(4)} * ${rX})`;
            const dy = `calc(${Math.sin(angle).toFixed(4)} * ${rY})`;

            const isHover = hoverIndex === i;

            // If we have a deck panel, open the overlay; otherwise navigate.
            const handleClick = (e: React.MouseEvent) => {
              if (c.panelId) {
                e.preventDefault();
                setActiveCard(c.panelId);
              }
              // Otherwise let the Link navigate normally.
            };

            const inner = (
              <>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.22em',
                    textTransform: 'uppercase',
                    color: isHover ? 'var(--indigo)' : 'var(--ash)',
                    fontVariantNumeric: 'tabular-nums',
                    transition: 'color 180ms ease',
                  }}
                >
                  {c.no}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 14,
                    fontWeight: 600,
                    letterSpacing: '-0.005em',
                    color: 'var(--bone)',
                    lineHeight: 1.1,
                  }}
                >
                  {c.title}
                </span>
              </>
            );

            const commonStyle: React.CSSProperties = {
              pointerEvents: 'auto',
              cursor: 'pointer',
              background: 'rgba(255,255,255,0.72)',
              backdropFilter: 'blur(18px) saturate(140%)',
              WebkitBackdropFilter: 'blur(18px) saturate(140%)',
              border: isHover
                ? '1px solid var(--indigo)'
                : '1px solid rgba(43,43,43,0.16)',
              borderRadius: 22,
              padding: '10px 16px 12px',
              minWidth: 128,
              textAlign: 'left',
              textDecoration: 'none',
              boxShadow: isHover
                ? '0 8px 28px rgba(3,51,255,0.16), 0 1px 0 rgba(43,43,43,0.06)'
                : '0 6px 22px rgba(43,43,43,0.08), 0 1px 0 rgba(43,43,43,0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              transition: 'border-color 180ms ease, box-shadow 220ms ease',
            };

            // We wrap the animated card in a positioning shell so framer
            // can freely animate `transform` without clobbering our ring
            // placement math. The shell holds the polar-coordinate offset,
            // and framer-motion animates opacity/scale on the inner div.
            return (
              <div
                key={c.no}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) translate(${dx}, ${dy})`,
                  pointerEvents: 'none',
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.05 + i * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ pointerEvents: 'auto' }}
                  onMouseEnter={() => setHoverIndex(i)}
                  onMouseLeave={() => setHoverIndex(null)}
                >
                  <Link
                    href={c.route}
                    onClick={handleClick}
                    aria-label={`${c.no} ${c.title}`}
                    data-card-index={i}
                    style={commonStyle}
                  >
                    {inner}
                  </Link>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
