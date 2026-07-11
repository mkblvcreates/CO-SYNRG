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
 *   [ ENTER WORLD · SOUND ON ]
 *   [ ENTER WORLD · SOUND OFF ]
 *   [ STANDARD WEB EXPERIENCE ]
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

const WaterBackdrop = dynamic(
  () => import('@/components/v17/WaterBackdrop').then((m) => m.WaterBackdrop),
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

type GLProbe = 'probing' | 'ok' | 'unsupported';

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
  const [gl, setGl] = useState<GLProbe>('probing');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [showMark, setShowMark] = useState(false);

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
      router.push('/world/');
    },
    [leaving, setHasAudio, enterWorld, router]
  );

  const worldReady = gl === 'ok';

  return (
    <>
      {/* Water backdrop — sits beneath the gate content */}
      <WaterBackdrop />

      <main
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 200,
          color: '#1E1E1E',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: HELV,
          overflow: 'hidden',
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
          style={{ marginBottom: 32, width: 112, height: 112 }}
        >
          {showMark && (
            <HeaderCoMarkV17
              size={112}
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
          color: 'rgba(30,30,30,0.55)',
          textTransform: 'uppercase',
          marginBottom: 14,
        }}
      >
        NSN × WEL + COHESION
      </div>

      <h1
        style={{
          fontSize: 'clamp(30px, 4.6vw, 52px)',
          fontWeight: 700,
          letterSpacing: '-0.03em',
          lineHeight: 1,
          margin: '0 0 20px',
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
          color: '#0333FF',
          textTransform: 'uppercase',
          minHeight: 18,
          marginBottom: 56,
          textAlign: 'center',
        }}
      >
        {BOOT_PHRASES[phraseIdx]}
      </div>

      {/* Entry pills — one uniform, centered, frosted-glass stack */}
      {gl === 'probing' ? (
        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            letterSpacing: 3,
            color: 'rgba(30,30,30,0.45)',
            textTransform: 'uppercase',
            minHeight: 51,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          CALIBRATING FIELD…
        </div>
      ) : (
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
                color: 'rgba(30,30,30,0.62)',
                margin: '0 0 6px',
              }}
            >
              The spatial world needs WebGL2, which this browser or device
              doesn&apos;t currently provide. The standard experience carries
              the full operating read.
            </p>
          )}
          {worldReady && (
            <>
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
                ENTER WORLD · SOUND ON
              </button>
              <button
                type="button"
                onClick={() => enter(false)}
                disabled={leaving}
                style={{ ...pillSecondary, opacity: leaving ? 0.55 : 1 }}
              >
                ENTER WORLD · SOUND OFF
              </button>
            </>
          )}
          <Link
            href="/standard/"
            style={worldReady ? pillGhost : { ...pillPrimary, textDecoration: 'none' }}
          >
            STANDARD WEB EXPERIENCE
          </Link>
        </div>
      )}

      {/* Foot strip */}
      <div
        style={{
          position: 'absolute',
          bottom: 26,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: MONO,
          fontSize: 9,
          letterSpacing: 4,
          color: 'rgba(30,30,30,0.4)',
          textTransform: 'uppercase',
        }}
      >
        WELLNESS · INNOVATION · CO-LIVING · REPLICABLE MODEL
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

// Frosted-glass pills — one uniform width so the stacked trio reads as a
// single instrument, not three differently-sized buttons.
const pillBase: React.CSSProperties = {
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
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  transition: 'all 220ms cubic-bezier(0.22, 1, 0.36, 1)',
};

const pillPrimary: React.CSSProperties = {
  ...pillBase,
  background: 'rgba(3,51,255,0.72)',
  border: '1px solid rgba(255,255,255,0.35)',
  color: '#FFFFFF',
};

const pillSecondary: React.CSSProperties = {
  ...pillBase,
  background: 'rgba(255,255,255,0.55)',
  border: '1px solid rgba(255,255,255,0.5)',
  color: '#1E1E1E',
};

const pillGhost: React.CSSProperties = {
  ...pillBase,
  background: 'rgba(255,255,255,0.32)',
  border: '1px solid rgba(255,255,255,0.4)',
  color: 'rgba(30,30,30,0.7)',
  textDecoration: 'none',
  fontSize: 12,
};
