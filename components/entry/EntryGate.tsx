'use client';

/**
 * COHESION SYNERGY v0.22 — EntryGate
 *
 * THE first landing. Two 3D mounts run here, both deliberately chosen:
 *   - WaterBackdrop: the same water + environment layer /world uses (see
 *     components/v17/WaterBackdrop.tsx), reused as the gate's persistent
 *     backdrop rather than the flat 2D veil. This is a heavier mount than
 *     the old v0.20 "nothing 3D before commit" rule allowed — accepted
 *     deliberately for visual fidelity, mitigated with the same
 *     capability-probed water quality + DPR cap /world's canvas uses (see
 *     lib/v16/capabilityProbe.ts), not skipped.
 *   - HeaderCoMarkV17: the isolated small-GLB R3F canvas already used in
 *     the header, shown larger here with a slow pulsing rotation as the
 *     landing's loader mark, floating above the water.
 * Mounts are staggered (see showMark below) so their GL contexts don't
 * initialize in the same tick — see the WebGL-context race note there.
 *
 *   [ ENTER WORLD ]
 *   [ STANDARD WEB EXPERIENCE ]
 *
 * v0.25 — collapsed from three pills (separate sound on/off entries) to
 * two. Enter World now enters with sound on by default.
 *
 * WebGL2 capability probe runs on mount. If the device/browser cannot run
 * the spatial world, the world pills step back and the Standard pill becomes
 * the primary route — automatic, no dead ends.
 *
 * NO localStorage / sessionStorage / cookies. Zustand + module state only.
 */

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { emit } from '@/lib/spatial-bus';
import { HeaderCoMarkV17 } from '@/components/v17/hud/HeaderCoMarkV17';

const DarkEntryBackdrop = dynamic(
  () => import('@/components/entry/DarkEntryBackdrop').then((m) => m.DarkEntryBackdrop),
  { ssr: false }
);


const HELV =
  "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

const BOOT_PHRASES = [
  'REGENERATIVE ECONOMICS.',
  'RESTORATIVE SYNERGY.',
  'EMERGE TOGETHER.',
  'INNOVATE. FACILITATE. MANIFEST.',
  'W·E·L ON OUR WAY TO GROWTH.',
];

// Foot strip taxonomy. Desktop shows the full dotted line; on mobile the
// four terms cycle one at a time (same cadence language as the boot
// phrase above) so the strip keeps its formality instead of wrapping
// into a cramped two-line block.
const FOOT_TERMS = ['WELLNESS', 'INNOVATION', 'CO-LIVING', 'REPLICABLE MODEL'];

// No 'probing' state by design. The gate used to render a "CALIBRATING
// FIELD…" placeholder until the WebGL2 probe resolved, which meant any
// stall in hydration (slow chunk, transient script error) left the entry
// page with NO way in — a hard dead end. It now starts optimistic and
// only ever downgrades, so the entry pills are present in the very first
// paint and the Standard link works even if JS never finishes booting.
type GLProbe = 'ok' | 'unsupported';

function probeWebGL2(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function EntryGate() {
  const router = useRouter();
  const setHasAudio = useWorld((s) => s.setHasAudio);
  const enterWorld = useWorld((s) => s.enterWorld);
  const [gl, setGl] = useState<GLProbe>('ok');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [showMark, setShowMark] = useState(false);
  // Mark scales with the viewport so the whole column (mark + text +
  // buttons) always clears the absolute foot strip — 420px is the desktop
  // ceiling, small screens shrink it rather than pushing the buttons down
  // into the footer.
  const [markSize, setMarkSize] = useState(420);
  const [isCompact, setIsCompact] = useState(false);
  const [footIdx, setFootIdx] = useState(0);

  useEffect(() => {
    const update = () => {
      setMarkSize(
        Math.round(Math.min(420, window.innerWidth * 0.8, window.innerHeight * 0.36))
      );
      setIsCompact(window.innerWidth < 768);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    if (!isCompact) return;
    const t = setInterval(() => setFootIdx((i) => (i + 1) % FOOT_TERMS.length), 2200);
    return () => clearInterval(t);
  }, [isCompact]);

  useEffect(() => {
    setGl(probeWebGL2() ? 'ok' : 'unsupported');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
  }, []);

  useEffect(() => {
    // Stagger the second (R3F/WebGL2) canvas mount slightly after the veil's
    // (raw WebGL1) canvas so the two don't create GL contexts in the same
    // tick — mounting both at once was observed to starve the veil's
    // context, leaving it silently blank.
    const t = setTimeout(() => setShowMark(true), 180);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setInterval(
      () => setPhraseIdx((i) => (i + 1) % BOOT_PHRASES.length),
      2600
    );
    return () => clearInterval(t);
  }, []);

  const enter = useCallback(
    (withAudio: boolean) => {
      if (leaving) return;
      setLeaving(true);
      setHasAudio(withAudio);
      enterWorld();
      emit('synerg:audio-toggle', { enabled: withAudio });
      // Dawn wash — the night field blooms to white before the light
      // civic world mounts, so the two scenes read as one continuous
      // move rather than a hard cut between palettes.
      window.setTimeout(() => router.push('/world/'), 900);
    },
    [leaving, setHasAudio, enterWorld, router]
  );

  const worldReady = gl === 'ok';

  return (
    <>
      {/* Night backdrop — grid floor + skyline beneath the gate content.
          The cursor effect lives IN the scene (a light pool raycast onto
          the ground that ripples the grid), not as a DOM overlay. */}
      <DarkEntryBackdrop />

      {/* Dawn wash — night blooms to the civic-light world on entry */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: leaving ? 1 : 0 }}
        transition={{ duration: leaving ? 0.85 : 0, ease: [0.4, 0, 0.2, 1] }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 400,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 46%, #FFFFFF 0%, #F4F6FA 45%, #E8EDF6 100%)',
        }}
      />

      <main
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 200,
          color: '#F4F6FA',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          // Extra bottom padding keeps the centered column (mark + text +
          // buttons) clear of the absolute foot strip on short viewports.
          padding: '24px 24px 96px',
          fontFamily: HELV,
          overflow: 'hidden',
          // The gate overlay must not eat the backdrop's cursor tracers /
          // click ripples — only the actual controls take pointer events.
          pointerEvents: 'none',
        }}
      >
        {/* Rotating + pulsing 3D CO mark — the landing's loader. Mount
            staggered slightly after the veil canvas (see showMark effect
            above) so the two WebGL contexts don't initialize in the same
            tick; the wrapper reserves the footprint either way so there's
            no layout shift when it pops in. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
          style={{ marginBottom: 30, width: markSize, height: markSize }}
        >
          {showMark && (
            <HeaderCoMarkV17
              size={markSize}
              label="COHESION mark"
              pulse={!reduced}
              speed={reduced ? 0 : 0.22}
              halo={false}
            />
          )}
        </motion.div>

      <div
        style={{
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: 4,
          color: 'rgba(244,246,250,0.55)',
          textTransform: 'uppercase',
          marginBottom: 10,
        }}
      >
        WEL + COHESION
      </div>

      <h1
        style={{
          fontSize: 'clamp(30px, 4.6vw, 52px)',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1,
          margin: '0 0 14px',
          textAlign: 'center',
        }}
      >
        COHESION SYNERGY
      </h1>

      {/* Boot phrase cycle */}
      <div
        aria-live="polite"
        style={{
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: 3,
          color: '#8FB4D9',
          textTransform: 'uppercase',
          minHeight: 18,
          marginBottom: 26,
          textAlign: 'center',
        }}
      >
        {BOOT_PHRASES[phraseIdx]}
      </div>

      {/* Entry pills — one uniform, centered, frosted-glass stack. Always
          rendered (never gated behind a probe placeholder) so the gate can
          never become a dead end. */}
      {(
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            alignItems: 'center',
            width: '100%',
          }}
        >
          {!worldReady && (
            <p
              style={{
                maxWidth: 340,
                textAlign: 'center',
                fontSize: 13,
                lineHeight: 1.6,
                color: 'rgba(244,246,250,0.62)',
                margin: '0 0 6px',
              }}
            >
              The spatial world needs WebGL2, which this browser or device
              doesn&apos;t currently provide. The standard experience carries
              the full operating read.
            </p>
          )}
          {worldReady && (
            <button
              type="button"
              onClick={() => enter(true)}
              disabled={leaving}
              style={{ ...pillPrimary, opacity: leaving ? 0.55 : 1 }}
            >
              <span
                aria-hidden
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  animation: reduced ? undefined : 'entry-dot-pulse 2.2s ease-in-out infinite',
                }}
              />
              ENTER WORLD
            </button>
          )}
          <Link
            href="/lobby/"
            style={{ ...pillGhost, textDecoration: 'none' }}
          >
            ENTER SPATIAL LOBBY
          </Link>
          <Link
            href="/standard/"
            style={worldReady ? pillGhost : { ...pillPrimary, textDecoration: 'none' }}
          >
            STANDARD WEB EXPERIENCE
          </Link>
        </div>
      )}

      {/* Foot strip — full dotted taxonomy on desktop; on mobile the terms
          cycle one at a time (see FOOT_TERMS) so the line stays a single
          formal strip rather than wrapping. */}
      <div
        aria-live="polite"
        style={{
          position: 'absolute',
          bottom: 26,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: MONO,
          fontSize: 9,
          letterSpacing: 4,
          color: 'rgba(244,246,250,0.4)',
          textTransform: 'uppercase',
          minHeight: 12,
        }}
      >
        {isCompact ? FOOT_TERMS[footIdx] : FOOT_TERMS.join(' · ')}
      </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
@keyframes entry-dot-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(0.8); } }
`,
          }}
        />
      </main>
    </>
  );
}

// Frosted-glass pills — one uniform width so the stacked pair reads as a
// single instrument, not two differently-sized buttons.
const pillBase: React.CSSProperties = {
  pointerEvents: 'auto',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 12,
  width: 320,
  maxWidth: '86vw',
  padding: '16px 28px',
  borderRadius: 999,
  fontFamily: HELV,
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: '0.08em',
  cursor: 'pointer',
  // visionOS retina glass — heavy blur + saturation so the night field
  // and grid genuinely refract through the pill, plus an inner top
  // highlight for the lit-edge look.
  backdropFilter: 'blur(28px) saturate(200%)',
  WebkitBackdropFilter: 'blur(28px) saturate(200%)',
  transition: 'all 220ms cubic-bezier(0.22, 1, 0.36, 1)',
};

const pillPrimary: React.CSSProperties = {
  ...pillBase,
  // Translucent indigo glass rather than a solid fill — the scene shows
  // through and the rim catches light.
  background:
    'linear-gradient(180deg, rgba(78,110,255,0.42) 0%, rgba(3,51,255,0.34) 100%)',
  border: '1px solid rgba(255,255,255,0.45)',
  boxShadow:
    'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(255,255,255,0.12), 0 12px 34px -14px rgba(3,51,255,0.7)',
  color: '#FFFFFF',
};

const pillGhost: React.CSSProperties = {
  ...pillBase,
  background:
    'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.07) 100%)',
  border: '1px solid rgba(255,255,255,0.3)',
  boxShadow:
    'inset 0 1px 0 rgba(255,255,255,0.4), 0 12px 30px -16px rgba(0,0,0,0.8)',
  color: 'rgba(244,246,250,0.92)',
  textDecoration: 'none',
  fontSize: 12,
};
