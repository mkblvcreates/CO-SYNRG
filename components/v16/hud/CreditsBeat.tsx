/**
 * COHESION SYNERGY v0.16 — Credits Beat
 *
 * Triggered on explicit end-of-journey interaction (CTA button from
 * the on-ramp perspective). NOT scroll-auto. Acts as the credits screen
 * for the journey — replaces the v0.15 DOM footer.
 */
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';

export function CreditsBeat() {
  const phase = useWorld((s) => s.phase);
  const setPhase = useWorld((s) => s.setPhase);
  return (
    <AnimatePresence>
      {phase === 'cta' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 48,
            display: 'grid',
            placeItems: 'center',
            background: 'radial-gradient(ellipse at center, rgba(4,16,26,0.85), rgba(2,6,12,0.96))',
            color: '#d8e7e3',
            padding: '5vh 4vw',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 560 }}>
            <div style={{ fontSize: 11, letterSpacing: 4, color: '#7fb3aa', marginBottom: 18 }}>
              END OF JOURNEY
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 300, letterSpacing: 2, color: '#e9d9b6', margin: '0 0 28px' }}>
              COHESION · SYNERGY
            </h2>
            <div style={{ display: 'grid', gap: 14, fontSize: 12, color: '#9fb6b0', letterSpacing: 0.6, marginBottom: 32 }}>
              <div><span style={{ color: '#cfb87a' }}>Operating thesis</span> · WEL + COHESION</div>
              <div><span style={{ color: '#cfb87a' }}>Pilot anchor</span> · Wichita</div>
              <div><span style={{ color: '#cfb87a' }}>Phase 0 origination</span> · COHESION Origin Group</div>
              <div><span style={{ color: '#cfb87a' }}>Capital lanes</span> · institutional · civic · stablecoin</div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href="/partnership/"
                style={{
                  background: 'transparent', border: '1px solid #cfb87a', color: '#cfb87a',
                  padding: '10px 22px', fontSize: 11, letterSpacing: 3, textDecoration: 'none',
                  textTransform: 'uppercase',
                }}
              >Partnership channel</a>
              <a
                href="/investor-portal/"
                style={{
                  background: 'transparent', border: '1px solid #7fb3aa', color: '#7fb3aa',
                  padding: '10px 22px', fontSize: 11, letterSpacing: 3, textDecoration: 'none',
                  textTransform: 'uppercase',
                }}
              >Diligence portal</a>
              <button
                onClick={() => setPhase('exploration')}
                style={{
                  background: 'transparent', border: '1px solid #3a5a62', color: '#9fb6b0',
                  padding: '10px 22px', fontSize: 11, letterSpacing: 3, cursor: 'pointer',
                  textTransform: 'uppercase',
                }}
              >Return to world</button>
            </div>
            <div style={{ marginTop: 36, fontSize: 10, letterSpacing: 2, color: '#3a5a62' }}>
              COHESION · WEL · WEL9 · SYNERGY HUBS · WEL STATIONS · ORIGIN GROUP · ORBITL
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
