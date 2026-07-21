/**
 * COHESION SYNERGY — Intro Journey HUD
 *
 * DOM overlay for the /world scroll intro (phase === 'intro' only),
 * carrying ALL of the journey's typography in the site's own fonts
 * (Helvetica Neue display + IBM Plex Mono eyebrows) — the 3D scene stays
 * wordless, justoperate-style:
 *
 *   • Sigil act — each orb's name/meaning revealed as a cinematic text
 *     block (mono eyebrow + display headline) that crossfades as the
 *     scroll moves between sigils. A "SCROLL" cue shows at the very start.
 *   • Proof act — the stacked level callout list pinned left: geodome row
 *     (the architecture's final, topmost level) at the head, then L4 down
 *     to B2. The highlight climbs UP the list with the bottom-up
 *     assembly; already-built rows stay solid, upcoming rows sit faded.
 *     Stays up through the beauty shot with every row lit.
 *
 * Subscribes via a coarse derived selector (band + active indices), so it
 * re-renders on beat boundaries, not every scrubbed frame.
 */
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import {
  EXPLORATION_PROGRESS,
  SIGIL_INTRO_START,
  SIGIL_INTRO_STEP,
  activeSigilIndexForProgress,
} from '@/lib/v16/perspectives';
import { CARRIERS } from '@/lib/v17/carriers';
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

type Band = 'statement1' | 'statement2' | 'sigils' | 'proof' | 'done';

const SIGILS_GATE = SIGIL_INTRO_START - SIGIL_INTRO_STEP / 2;

function bandFor(progress: number, phase: string): Band {
  if (phase !== 'intro') return 'done';
  if (progress < SIGILS_GATE * 0.5) return 'statement1';
  if (progress < SIGILS_GATE) return 'statement2';
  if (progress < PROOF_PROGRESS_START - PROOF_PROGRESS_STEP / 2) return 'sigils';
  if (progress < EXPLORATION_PROGRESS) return 'proof';
  return 'done';
}

/** Act 0 — the two statement-and-claim moments that define COHESION,
 * played over the opening establishing shot before the corridor begins. */
const STATEMENTS = [
  {
    id: 'statement1',
    eyebrow: 'COHESION SYNERGY / REGENERATIVE CIVIC INFRASTRUCTURE',
    headline: 'COHESION SYNERGY exists to reunify what the market has separated.',
    body: 'Structured as regenerative civic infrastructure — an integrated operating model where wellness, compute, culture, workforce, residency, and applied research move together inside one platform.',
    kicker:
      'The future does not break because there is no technology. It breaks because too much of the world has been designed and built in fragments. We deserve a new human infrastructure — spaces inclusive to Cultural Wellness.',
  },
  {
    id: 'statement2',
    eyebrow: 'EMERGE TOGETHER',
    headline:
      'Enabling passion that scales beyond global problems — building a better future, together, now.',
    body: 'The future will not be built by one company or one idea — it will be built together. COHESION SYNERGY© is a global hub that unites innovators, creators, investors, and institutions to create regenerative, conscious cities and civic systems for humanity’s next chapter.',
    kicker: null as string | null,
  },
];

/** Rows displayed top-down like a building section drawing — the geodome
 * (the architecture's final, topmost level) leads the list, then L4 down
 * to B2. The highlight climbs UP this list as the bottom-up assembly
 * proceeds, reaching the dome row last. */
const ROWS_TOP_DOWN = [
  { id: GEODOME.id, code: GEODOME.code, label: GEODOME.label },
  ...[...BUILDING_LEVELS].reverse().map((l) => ({ id: l.id, code: l.code, label: l.label })),
];

/** Bottom-up stop index (0=B2 … 5=L4, DOME_STOP_INDEX=dome) → row index
 * in ROWS_TOP_DOWN (0=dome, 1=L4 … 6=B2). */
function rowForStop(stop: number): number {
  return stop === DOME_STOP_INDEX ? 0 : 1 + (BUILDING_LEVELS.length - 1 - stop);
}

export function IntroJourneyHUD() {
  // One string selector: re-renders only when the band or an active index
  // changes, never on intermediate scrub frames.
  const key = useWorld((s) => {
    const band = bandFor(s.progress, s.phase);
    const sigil = activeSigilIndexForProgress(s.progress);
    const stop = activeLevelIndexForProgress(s.progress);
    return `${band}:${sigil === null ? '-' : sigil}:${stop === null ? '-' : stop}`;
  });
  const [band, sigilRaw, stopRaw] = key.split(':');
  const sigilIndex = sigilRaw === '-' ? null : Number(sigilRaw);
  const activeStop = stopRaw === '-' ? null : Number(stopRaw);
  const activeRow = activeStop === null ? null : rowForStop(activeStop);
  const carrier = sigilIndex === null ? null : CARRIERS[sigilIndex];

  const statement = STATEMENTS.find((s) => s.id === band) ?? null;

  return (
    <>
      {/* ——— Act 0: the two statement moments, each on a frosted retina
          liquid-glass card floating over the opening shot. Bold messaging
          throughout; on exit the card tilts up and away (perspective
          rotateX) — the journey begins as it clears the frame. ——— */}
      <AnimatePresence mode="wait">
        {statement && (
          <motion.div
            key={statement.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 40,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
              padding: 'clamp(16px, 5vw, 96px)',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 34, rotateX: -7 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -90, rotateX: 18 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformPerspective: 1100,
                maxWidth: 860,
                width: '100%',
                padding: 'clamp(28px, 4.5vw, 56px)',
                borderRadius: 28,
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(32px) saturate(170%)',
                WebkitBackdropFilter: 'blur(32px) saturate(170%)',
                border: '1px solid rgba(255,255,255,0.7)',
                boxShadow:
                  '0 34px 90px rgba(30,30,30,0.2), inset 0 1px 0 rgba(255,255,255,0.85)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 20,
                  fontFamily: MONO,
                  fontSize: 11,
                  letterSpacing: '0.3em',
                  color: '#0333FF',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                }}
              >
                <span aria-hidden style={{ width: 28, height: 1, background: '#0333FF' }} />
                {statement.eyebrow}
              </div>
              <h1
                style={{
                  margin: '0 0 20px',
                  fontFamily: HELV,
                  fontSize: 'clamp(28px, 4.2vw, 52px)',
                  fontWeight: 800,
                  letterSpacing: '-0.026em',
                  lineHeight: 1.05,
                  color: '#1E1E1E',
                }}
              >
                {statement.headline}
              </h1>
              <p
                style={{
                  margin: 0,
                  maxWidth: 700,
                  fontFamily: HELV,
                  fontSize: 'clamp(15px, 1.6vw, 19px)',
                  lineHeight: 1.55,
                  fontWeight: 600,
                  color: 'rgba(30,30,30,0.85)',
                }}
              >
                {statement.body}
              </p>
              {statement.kicker && (
                <p
                  style={{
                    margin: '18px 0 0',
                    maxWidth: 660,
                    fontFamily: HELV,
                    fontSize: 'clamp(13px, 1.35vw, 16px)',
                    lineHeight: 1.6,
                    fontWeight: 500,
                    color: 'rgba(30,30,30,0.68)',
                  }}
                >
                  {statement.kicker}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ——— Sigil act: cinematic name/meaning reveal ——— */}
      <AnimatePresence mode="wait">
        {band === 'sigils' && carrier && (
          <motion.div
            key={carrier.id}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed',
              left: 'clamp(20px, 5vw, 72px)',
              bottom: 'clamp(72px, 14vh, 150px)',
              zIndex: 40,
              pointerEvents: 'none',
              maxWidth: 'min(640px, 84vw)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginBottom: 18,
                fontFamily: MONO,
                fontSize: 11,
                letterSpacing: '0.3em',
                color: '#0333FF',
                textTransform: 'uppercase',
              }}
            >
              <span aria-hidden style={{ width: 28, height: 1, background: '#0333FF' }} />
              COHZN {String(sigilIndex! + 1).padStart(2, '0')} / {carrier.label}
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: HELV,
                fontSize: 'clamp(26px, 3.6vw, 46px)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.12,
                color: '#1E1E1E',
              }}
            >
              {carrier.meaning}
            </h2>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ——— Scroll-to-start signal, small and quiet, through the landing ——— */}
      <AnimatePresence>
        {(band === 'statement1' || band === 'statement2') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            style={{
              position: 'fixed',
              bottom: 26,
              left: 0,
              right: 0,
              zIndex: 40,
              display: 'grid',
              placeItems: 'center',
              gap: 10,
              pointerEvents: 'none',
              fontFamily: MONO,
              fontSize: 10,
              letterSpacing: 6,
              color: 'rgba(30,30,30,0.5)',
              textTransform: 'uppercase',
            }}
          >
            <span>Scroll to Start</span>
            <motion.span
              aria-hidden
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ display: 'block', width: 1, height: 22, background: 'rgba(30,30,30,0.35)' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ——— Proof act: stacked level callout (geodome-first) ——— */}
      <AnimatePresence>
        {band === 'proof' && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed',
              left: 'clamp(16px, 4vw, 56px)',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 40,
              pointerEvents: 'none',
              width: 'min(340px, 78vw)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 14,
                fontFamily: MONO,
                fontSize: 10,
                letterSpacing: '0.26em',
                color: '#0333FF',
                textTransform: 'uppercase',
              }}
            >
              <span aria-hidden style={{ width: 26, height: 1, background: '#0333FF' }} />
              Proof / {BUILDING_STATS[0].amount} of architecture
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ROWS_TOP_DOWN.map((row, r) => {
                const isActive = activeRow === r;
                // The climb goes bottom-up, so in this top-down list the
                // already-built levels sit BELOW the active row (higher r).
                // Beauty shot (activeRow null): everything lit.
                const visited = activeRow === null || r >= activeRow;
                return (
                  <div
                    key={row.id}
                    className="glass-tight"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '9px 14px',
                      borderRadius: 12,
                      opacity: isActive ? 1 : visited ? 0.82 : 0.38,
                      border: isActive
                        ? '1px solid rgba(3,51,255,0.45)'
                        : '1px solid rgba(255,255,255,0.5)',
                      transition: 'opacity 320ms ease, border-color 320ms ease',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 30,
                        height: 22,
                        borderRadius: 6,
                        fontFamily: MONO,
                        fontSize: 10,
                        fontWeight: 600,
                        letterSpacing: 1,
                        background: isActive ? '#0333FF' : 'rgba(30,30,30,0.08)',
                        color: isActive ? '#FFFFFF' : 'rgba(30,30,30,0.6)',
                        transition: 'background 320ms ease, color 320ms ease',
                      }}
                    >
                      {row.code}
                    </span>
                    <span
                      style={{
                        fontFamily: HELV,
                        fontSize: 12.5,
                        fontWeight: 600,
                        letterSpacing: '0.01em',
                        color: '#1E1E1E',
                        textTransform: 'uppercase',
                      }}
                    >
                      {row.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
