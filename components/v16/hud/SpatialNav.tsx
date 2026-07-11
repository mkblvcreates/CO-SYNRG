/**
 * COHESION SYNERGY v0.16 — Spatial Nav (intents only, no URL changes)
 *
 * Left: COHESION mark. Right: nav items firing setActiveCard / GSAP camera
 * intents. No DOM page swaps. Hidden during boot/loading/audio_choice.
 */
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { worldCards } from '@/lib/v16/registry';
import { perspectiveById } from '@/lib/v16/perspectives';

const PRIMARY_NAV = ['ecosystem', 'spine', 'hub', 'campus', 'whitepaper', 'partnership', 'investor'];

export function SpatialNav() {
  const phase = useWorld((s) => s.phase);
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const setActiveCard = useWorld((s) => s.setActiveCard);
  const setProgress = useWorld((s) => s.setProgress);
  const activeCard = useWorld((s) => s.activeCard);

  const visible =
    enteredWorld &&
    (phase === 'intro' || phase === 'exploration' || phase === 'focused_card' || phase === 'cta');

  const openCard = (cardId: string) => {
    const card = worldCards.find((c) => c.id === cardId);
    if (!card) return;
    const persp = perspectiveById(card.perspectiveId);
    if (persp) setProgress(persp.progress);
    setActiveCard(cardId);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.5 }}
          aria-label="Spatial navigation"
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0,
            zIndex: 40,
            padding: '14px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            background: 'linear-gradient(to bottom, rgba(4,16,26,0.55), rgba(4,16,26,0))',
            pointerEvents: 'none',
          }}
        >
          <button
            onClick={() => openCard('home')}
            aria-label="COHESION home"
            style={{
              pointerEvents: 'auto',
              background: 'transparent',
              border: 'none',
              color: '#e9d9b6',
              letterSpacing: 4,
              fontSize: 12,
              cursor: 'pointer',
              padding: '8px 10px',
              fontWeight: 300,
            }}
          >
            COHESION · SYNERGY
          </button>
          <ul
            style={{
              listStyle: 'none',
              margin: 0, padding: 0,
              display: 'flex',
              gap: 4,
              pointerEvents: 'auto',
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
            }}
          >
            {PRIMARY_NAV.map((id) => {
              const card = worldCards.find((c) => c.id === id);
              if (!card) return null;
              const isActive = activeCard === id;
              return (
                <li key={id}>
                  <button
                    onClick={() => openCard(id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: isActive ? '#cfb87a' : '#9fb6b0',
                      letterSpacing: 2,
                      fontSize: 11,
                      padding: '8px 12px',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      transition: 'color 200ms ease',
                    }}
                  >
                    {card.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
