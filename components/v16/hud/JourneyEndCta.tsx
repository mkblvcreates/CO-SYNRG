/**
 * COHESION SYNERGY v0.16 — JourneyEndCta
 *
 * Quiet in-world prompt that appears near the end of the exploration
 * progress. Clicking triggers the credits beat (phase = 'cta').
 * Never auto-triggers — explicit interaction only.
 */
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';

export function JourneyEndCta() {
  const phase = useWorld((s) => s.phase);
  const progress = useWorld((s) => s.progress);
  const setPhase = useWorld((s) => s.setPhase);
  const visible = (phase === 'exploration' || phase === 'focused_card') && progress > 0.85;
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.6 }}
          onClick={() => setPhase('cta')}
          style={{
            position: 'fixed',
            bottom: 28,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 35,
            background: 'rgba(8,22,30,0.6)',
            border: '1px solid #cfb87a',
            color: '#cfb87a',
            padding: '12px 26px',
            fontSize: 11,
            letterSpacing: 3,
            cursor: 'pointer',
            textTransform: 'uppercase',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          End the journey
        </motion.button>
      )}
    </AnimatePresence>
  );
}
