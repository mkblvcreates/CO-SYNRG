/**
 * COHESION SYNERGY v0.17 — World Card Overlay (deck-styled)
 *
 * Reads activeCard id from Zustand and mounts the matching DeckPanel
 * INSIDE the world, as a frosted SpatialOS v2 card. Same deck content
 * as the flat home, condensed to overlay variant. Click-outside or
 * Close returns camera to exploration.
 */
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { useWorld } from '@/lib/v16/store';
import { panelById } from '@/lib/v17/deck';
import { DeckPanelView } from '@/components/v17/DeckPanelView';

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";

export function WorldCardOverlayV17() {
  const activeCard = useWorld((s) => s.activeCard);
  const setActiveCard = useWorld((s) => s.setActiveCard);
  const panel = activeCard ? panelById(activeCard) : null;

  // ESC to close
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCard(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel, setActiveCard]);

  return (
    <AnimatePresence>
      {panel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42 }}
          aria-modal="true"
          role="dialog"
          aria-labelledby={`worldcard-${panel.id}`}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 45,
            background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.62) 100%)',
            display: 'grid',
            placeItems: 'center',
            padding: '4vh 4vw',
          }}
          onClick={() => setActiveCard(null)}
        >
          <motion.article
            initial={{ y: 24, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'rgba(255,255,255,0.94)',
              border: '1px solid rgba(43,43,43,0.16)',
              borderRadius: 22,
              backdropFilter: 'blur(18px) saturate(140%)',
              WebkitBackdropFilter: 'blur(18px) saturate(140%)',
              color: 'var(--bone)',
              maxWidth: 780,
              width: '100%',
              maxHeight: '88vh',
              overflowY: 'auto',
              padding: 0,
              boxShadow:
                '0 30px 80px rgba(43,43,43,0.18), 0 1px 0 rgba(43,43,43,0.05)',
              position: 'relative',
            }}
          >
            {/* Corner registration — soft dots, not hard brackets (circular format) */}
            <div
              aria-hidden
              style={{
                position: 'absolute',
                top: 16,
                left: 16,
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--indigo)',
                opacity: 0.5,
              }}
            />
            <div
              aria-hidden
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--indigo)',
                opacity: 0.5,
              }}
            />

            <DeckPanelView panel={panel} variant="overlay" />

            {/* Footer controls */}
            <div
              style={{
                display: 'flex',
                gap: 14,
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 24px 22px',
                borderTop: '1px solid rgba(43,43,43,0.10)',
                flexWrap: 'wrap',
              }}
            >
              <a
                href={panel.flatRoute}
                style={{
                  fontFamily: HELV,
                  fontWeight: 500,
                  fontSize: 13,
                  letterSpacing: '-0.003em',
                  color: 'var(--ash)',
                  textDecoration: 'none',
                }}
              >
                Flat fallback · {panel.flatRoute}
              </a>
              <button
                onClick={() => setActiveCard(null)}
                className="glass-tight"
                style={{
                  border: 'none',
                  color: 'var(--bone)',
                  padding: '10px 22px',
                  fontFamily: HELV,
                  fontWeight: 600,
                  fontSize: 13,
                  letterSpacing: '-0.003em',
                  cursor: 'pointer',
                  borderRadius: 999,
                }}
              >
                Close
              </button>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
