/**
 * COHESION SYNERGY v0.16 — WorldCard Overlay (DOM-primary)
 *
 * Reads activeCard from Zustand. Renders a single overlay panel above
 * the canvas. Long-form text stays crisp + accessible. Close returns
 * camera to exploration phase.
 */
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { cardById } from '@/lib/v16/registry';

export function WorldCardOverlay() {
  const activeCard = useWorld((s) => s.activeCard);
  const setActiveCard = useWorld((s) => s.setActiveCard);
  const card = activeCard ? cardById(activeCard) : null;

  return (
    <AnimatePresence>
      {card && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          aria-modal="true"
          role="dialog"
          aria-labelledby="worldcard-title"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 45,
            background: 'rgba(2,8,12,0.42)',
            display: 'grid',
            placeItems: 'center',
            padding: '5vh 4vw',
          }}
          onClick={() => setActiveCard(null)}
        >
          <motion.article
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(180deg, rgba(8,22,30,0.92), rgba(4,12,18,0.94))',
              border: '1px solid rgba(207,184,122,0.18)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              color: '#d8e7e3',
              maxWidth: 720,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '36px 40px',
              boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
            }}
          >
            <div
              style={{
                fontSize: 10,
                letterSpacing: 3,
                color: '#cfb87a',
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              {card.eyebrow}
            </div>
            <h2
              id="worldcard-title"
              style={{
                fontSize: 26,
                fontWeight: 300,
                letterSpacing: 1.5,
                color: '#e9d9b6',
                margin: '0 0 22px',
              }}
            >
              {card.title}
            </h2>
            {card.body.map((p, i) => (
              <p
                key={i}
                style={{
                  fontSize: 15,
                  lineHeight: 1.75,
                  color: '#cdd9d5',
                  margin: '0 0 14px',
                  fontWeight: 300,
                }}
              >
                {p}
              </p>
            ))}
            {card.bullets && (
              <ul style={{ margin: '14px 0 0', paddingLeft: 18, color: '#9fb6b0' }}>
                {card.bullets.map((b, i) => (
                  <li key={i} style={{ marginBottom: 8, fontSize: 14, letterSpacing: 0.3 }}>
                    {b}
                  </li>
                ))}
              </ul>
            )}
            <div
              style={{
                marginTop: 28,
                display: 'flex',
                gap: 14,
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
              }}
            >
              {card.cta ? (
                <a
                  href={card.cta.href}
                  style={{
                    background: 'transparent',
                    border: '1px solid #cfb87a',
                    color: '#cfb87a',
                    padding: '9px 18px',
                    fontSize: 11,
                    letterSpacing: 3,
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                  }}
                >
                  {card.cta.label}
                </a>
              ) : (
                <span style={{ fontSize: 10, color: '#5a7c80', letterSpacing: 2 }}>
                  Continue in world
                </span>
              )}
              <button
                onClick={() => setActiveCard(null)}
                style={{
                  background: 'transparent',
                  border: '1px solid #3a5a62',
                  color: '#9fb6b0',
                  padding: '9px 18px',
                  fontSize: 11,
                  letterSpacing: 3,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
            <div style={{ marginTop: 22, fontSize: 10, color: '#3a5a62', letterSpacing: 2 }}>
              Flat-route fallback: <a href={card.flatRoute} style={{ color: '#5a7c80' }}>{card.flatRoute}</a>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
