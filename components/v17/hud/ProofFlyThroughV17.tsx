/**
 * COHESION SYNERGY — Proof Architecture Fly-Through trigger + HUD
 *
 * A single standalone trigger (deliberately NOT one of the nine COHZN
 * carrier buttons — that ring is a hard WEL9 constraint) that tweens the
 * world's progress value continuously back down through the proof-*
 * perspectives, so CameraRig's existing bracket/lerp machinery rewinds
 * the intro's climb: descending from the geodome past every layer to
 * land on the FIRST slab (B2). Because BuildingStack's assembly reveal
 * reads the same progress value, the structure visibly deconstructs
 * layer by layer on the way down — and reassembles on Return. A floating
 * callout tracks each layer as it passes (geodome included); arriving at
 * B2 surfaces the building's footprint stats with a "Return" affordance.
 */
'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useWorld } from '@/lib/v16/store';
import { scenePerspectives } from '@/lib/v16/perspectives';
import {
  BUILDING_LEVELS,
  BUILDING_STATS,
  GEODOME,
  DOME_STOP_INDEX,
  PROOF_PROGRESS_START,
  PROOF_PROGRESS_STEP,
  activeLevelIndexForProgress,
} from '@/lib/v17/buildingLevels';

const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

/** The excursion lands on the first slab — B2, the stack's foundation. */
const PROOF_FIRST_SLAB = PROOF_PROGRESS_START;
/** Top of the free-scrub range — just past the geodome stop, staying
 * inside its active pad so the callout never blanks mid-scrub. */
const PROOF_SCRUB_MAX =
  PROOF_PROGRESS_START + (DOME_STOP_INDEX + 0.4) * PROOF_PROGRESS_STEP;
const RETURN_PROGRESS = scenePerspectives.find((p) => p.id === 'orbit')?.progress ?? 0.12;

type FlightPhase = 'idle' | 'flying' | 'arrived' | 'returning';

export function ProofFlyThroughV17() {
  const phase = useWorld((s) => s.phase);
  const enteredWorld = useWorld((s) => s.enteredWorld);
  const activeCard = useWorld((s) => s.activeCard);
  const setProgress = useWorld((s) => s.setProgress);
  const setProofActive = useWorld((s) => s.setProofActive);
  const [flight, setFlight] = useState<FlightPhase>('idle');
  // Mobile: trigger + callout sit bottom-center (the stack is framed
  // above them); desktop keeps the trigger off to the right.
  const [isCompact, setIsCompact] = useState(false);
  useEffect(() => {
    const update = () => setIsCompact(window.innerWidth < 768);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const proxy = useRef({ value: 0 });

  const activeLevelIndex = useWorld((s) => activeLevelIndexForProgress(s.progress));
  // The descent passes the geodome first (the architecture's topmost,
  // final level) — it gets a callout like every floor slab does.
  const level =
    activeLevelIndex === null
      ? null
      : activeLevelIndex === DOME_STOP_INDEX
        ? GEODOME
        : BUILDING_LEVELS[activeLevelIndex];

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  // While the excursion is anything but idle, the exploration menu (ring /
  // dock) and the restart control step aside — the proof scroll-through
  // and its layer card own the screen until "Return to Overview".
  useEffect(() => {
    setProofActive(flight !== 'idle');
  }, [flight, setProofActive]);

  // Once arrived, scroll control is handed to the visitor: wheel / touch
  // scrubs progress up and down the proof range, so each layer (B2 up to
  // the geodome) can be visited and re-visited at their own pace — the
  // camera, slab assembly, and callout all track the same value.
  useEffect(() => {
    if (flight !== 'arrived') return;
    const scrub = (delta: number) => {
      const cur = useWorld.getState().progress;
      const next = Math.min(PROOF_SCRUB_MAX, Math.max(PROOF_FIRST_SLAB, cur + delta));
      setProgress(next);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      scrub(e.deltaY * 0.00005);
    };
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const y = e.touches[0].clientY;
      scrub((lastY - y) * 0.0002);
      lastY = y;
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [flight, setProgress]);

  const fly = () => {
    tweenRef.current?.kill();
    proxy.current.value = useWorld.getState().progress;
    setFlight('flying');
    tweenRef.current = gsap.to(proxy.current, {
      value: PROOF_FIRST_SLAB,
      duration: 6,
      ease: 'power2.inOut',
      onUpdate: () => setProgress(proxy.current.value),
      onComplete: () => setFlight('arrived'),
    });
  };

  const returnToOverview = () => {
    tweenRef.current?.kill();
    proxy.current.value = useWorld.getState().progress;
    setFlight('returning');
    tweenRef.current = gsap.to(proxy.current, {
      value: RETURN_PROGRESS,
      duration: 2.2,
      ease: 'power2.inOut',
      onUpdate: () => setProgress(proxy.current.value),
      onComplete: () => setFlight('idle'),
    });
  };

  // Deliberately excludes 'intro' — same reasoning as SpatialNavV17: this
  // is an exploration-phase excursion, not part of the scroll journey.
  const visible =
    enteredWorld &&
    !activeCard &&
    (phase === 'exploration' || phase === 'cta');

  if (!visible) return null;

  return (
    <>
      {(flight === 'idle') && (
        <motion.button
          type="button"
          onClick={fly}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-tight"
          style={{
            position: 'fixed',
            bottom: isCompact ? 172 : 28,
            // Centered via auto margins on mobile — framer-motion owns the
            // transform property, so translateX centering would be clobbered.
            left: isCompact ? 0 : 'auto',
            right: isCompact ? 0 : 28,
            marginLeft: isCompact ? 'auto' : undefined,
            marginRight: isCompact ? 'auto' : undefined,
            width: isCompact ? 'fit-content' : undefined,
            zIndex: 41,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '13px 22px',
            borderRadius: 999,
            border: 'none',
            fontFamily: HELV,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: '#1E1E1E',
            cursor: 'pointer',
          }}
        >
          <span aria-hidden style={{ color: '#0333FF' }}>◆</span>
          Proof Architecture
        </motion.button>
      )}

      <AnimatePresence>
        {(flight === 'flying' || flight === 'arrived' || flight === 'returning') && level && (
          <motion.div
            key={level.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass"
            style={{
              position: 'fixed',
              bottom: 28,
              // Centered via auto margins, not translateX — framer-motion
              // owns the transform property (it animates y), so a
              // translateX(-50%) here would be clobbered and the card
              // would sit off-center.
              left: 0,
              right: 0,
              marginLeft: 'auto',
              marginRight: 'auto',
              zIndex: 40,
              width: 'min(420px, 88vw)',
              padding: '18px 22px',
              borderRadius: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 8,
                fontFamily: MONO,
                fontSize: 10,
                letterSpacing: '0.24em',
                color: '#0333FF',
                textTransform: 'uppercase',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: 'rgba(3,51,255,0.1)',
                  fontSize: 10,
                }}
              >
                {level.code}
              </span>
              Proof Architecture
            </div>
            <div
              style={{
                fontFamily: HELV,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: '-0.01em',
                color: '#1E1E1E',
                marginBottom: 4,
              }}
            >
              {level.label}
            </div>
            <div
              style={{
                fontFamily: HELV,
                fontSize: 13,
                lineHeight: 1.5,
                color: 'rgba(30,30,30,0.66)',
              }}
            >
              {level.detail}
            </div>

            {flight === 'arrived' && (
              <>
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: MONO,
                    fontSize: 9,
                    letterSpacing: '0.22em',
                    color: '#0333FF',
                    textTransform: 'uppercase',
                  }}
                >
                  Scroll — climb the stack, level by level
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
                    gap: 10,
                    margin: '16px 0 4px',
                    paddingTop: 14,
                    borderTop: '1px solid rgba(43,43,43,0.12)',
                  }}
                >
                  {BUILDING_STATS.map((s) => (
                    <div key={s.label}>
                      <div
                        style={{
                          fontFamily: HELV,
                          fontSize: 15,
                          fontWeight: 700,
                          color: '#1E1E1E',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {s.amount}
                      </div>
                      <div
                        style={{
                          fontFamily: MONO,
                          fontSize: 8,
                          letterSpacing: '0.16em',
                          color: 'rgba(30,30,30,0.5)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={returnToOverview}
                  style={{
                    marginTop: 10,
                    width: '100%',
                    padding: '10px 18px',
                    borderRadius: 999,
                    border: '1px solid rgba(43,43,43,0.2)',
                    background: 'transparent',
                    fontFamily: HELV,
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    color: '#1E1E1E',
                    cursor: 'pointer',
                  }}
                >
                  Return to Overview
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
