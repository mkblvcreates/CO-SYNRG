/**
 * COHESION SYNERGY — Return Button (exploration only)
 *
 * A side tab clinging to the LEFT edge: at rest only a sliver of the
 * frosted disc peeks in, pulsing subtly so it reads as "there's something
 * here." On hover / touch it slides out to the full RETURN sigil with a
 * label; selecting it restarts the entire world experience from the first
 * entry beat (same reset the entry gate performs).
 *
 * Hidden during the Proof Architecture excursion (proofActive) — the menu
 * and this control both step aside until "Return to Overview".
 */
'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { CARRIERS } from '@/lib/v17/carriers';

const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

export function ReturnButton() {
  const phase = useWorld((s) => s.phase);
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const activeCard = useWorld((s) => s.activeCard);
  const proofActive = useWorld((s) => s.proofActive);
  const enterWorld = useWorld((s) => s.enterWorld);
  const returnCarrier = CARRIERS.find((c) => c.id === 'return')!;
  const [open, setOpen] = useState(false);

  const visible =
    enteredWorld &&
    !activeCard &&
    !proofActive &&
    (phase === 'exploration' || phase === 'cta');

  const restart = () => {
    setOpen(false);
    enterWorld(); // phase → intro, progress → 0, activeCard cleared
    window.scrollTo(0, 0);
  };

  // Reveal on hover / first touch; only restart once revealed, so a stray
  // tap on the sliver opens it rather than immediately resetting.
  const activate = () => {
    if (open) restart();
    else setOpen(true);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            left: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 42,
          }}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <style
            dangerouslySetInnerHTML={{
              __html: `@keyframes return-tab-pulse { 0%,100% { box-shadow: 0 0 7px rgba(3,51,255,0.12), 0 8px 18px -10px rgba(30,30,30,0.35); } 50% { box-shadow: 0 0 20px rgba(3,51,255,0.42), 0 8px 18px -10px rgba(30,30,30,0.35); } }`,
            }}
          />
          <button
            type="button"
            onClick={activate}
            onTouchStart={(e) => {
              e.preventDefault();
              activate();
            }}
            aria-label={open ? 'Restart the world experience' : 'Reveal restart'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              // At rest the disc hangs mostly off the left edge; reveal
              // slides the whole tab in.
              transform: open ? 'translateX(14px)' : 'translateX(-34px)',
              transition: 'transform 360ms cubic-bezier(0.22,1,0.36,1)',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <span
              aria-hidden
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 54,
                height: 54,
                borderRadius: '50%',
                flexShrink: 0,
                background: 'rgba(255,255,255,0.82)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                border: '1px solid rgba(255,255,255,0.7)',
                animation: 'return-tab-pulse 2.8s ease-in-out infinite',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={returnCarrier.glyph}
                alt=""
                aria-hidden
                style={{ width: 24, height: 24, objectFit: 'contain' }}
              />
            </span>
            <AnimatePresence>
              {open && (
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.25 }}
                  style={{
                    fontFamily: MONO,
                    fontSize: 10,
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                    color: '#0333FF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Restart
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
