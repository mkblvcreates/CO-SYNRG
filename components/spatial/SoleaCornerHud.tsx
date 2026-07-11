'use client';

/**
 * SoleaCornerHud — persistent corner HUD for SOLEA.
 *
 * State machine (v0.13):
 *   - HIDDEN  →  pre-gate and through Anchor 1 assembly (SOLEA is the center
 *                hologram during Arrival, so the corner orb stays off until
 *                the 9 satellites have settled and the camera starts drifting
 *                to the Operating Spine — keyed off window.__driftProgress).
 *   - PILL    →  Anchors 2-6. A small breathing PhotonOrb sits in the bottom-
 *                right with the SOLEA label. Cursor-reactive pulse. Tap to
 *                expand.
 *   - SUMMONED → Full-screen translucent overlay with a larger PhotonOrb +
 *                placeholder voice-agent terminal. Closes on overlay-click or
 *                Escape.
 *
 * Future hook: when LiveKit voice agent is deployed, SUMMONED mode connects
 * a LiveKit room and renders the agent's reactive waveform feeding the
 * PhotonOrb point cloud (audio-reactive density). Marked with a TODO below.
 *
 * No localStorage / sessionStorage / cookies — pure React state, hard rule.
 */

import { Suspense, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

const PhotonOrb = dynamic(
  () => import('@/components/three/PhotonOrb').then((m) => m.PhotonOrb),
  { ssr: false }
);

type SoleaState = 'hidden' | 'pill' | 'summoned';

// SOLEA reveals once Arrival has assembled and camera begins drifting.
// Drift band 0..0.18 is Arrival assembly; we reveal at 0.20 so there's a
// clean handoff (cluster locked, camera starting to descend toward Spine).
const REVEAL_AT = 0.2;

export function SoleaCornerHud() {
  const [state, setState] = useState<SoleaState>('hidden');
  const stateRef = useRef<SoleaState>('hidden');
  stateRef.current = state;

  // Watch driftProgress to flip hidden → pill
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const p =
        (typeof window !== 'undefined' ? (window as any).__driftProgress : 0) ?? 0;
      if (stateRef.current === 'hidden' && p >= REVEAL_AT) {
        setState('pill');
      } else if (stateRef.current === 'pill' && p < REVEAL_AT - 0.02) {
        // scroll back up past Arrival → SOLEA returns to center, corner hides
        setState('hidden');
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Escape closes summoned overlay
  useEffect(() => {
    if (state !== 'summoned') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setState('pill');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state]);

  if (state === 'hidden') return null;

  return (
    <>
      {/* PILL — always rendered when not hidden so the orb canvas isn't
          torn down + remounted on every summon. We just animate scale/opacity. */}
      <SoleaPill
        visible={state === 'pill'}
        onTap={() => setState('summoned')}
      />

      {state === 'summoned' && (
        <SoleaSummoned onClose={() => setState('pill')} />
      )}
    </>
  );
}

/* ---------------------------------------------------------------------- */
/*  PILL — small breathing corner orb + SOLEA label                       */
/* ---------------------------------------------------------------------- */

function SoleaPill({
  visible,
  onTap,
}: {
  visible: boolean;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Summon SOLEA"
      style={{
        position: 'fixed',
        right: 22,
        bottom: 22,
        zIndex: 9000,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '6px 16px 6px 6px',
        borderRadius: 999,
        background: 'rgba(18, 22, 30, 0.55)',
        backdropFilter: 'blur(18px) saturate(180%)',
        WebkitBackdropFilter: 'blur(18px) saturate(180%)',
        border: '1px solid rgba(180, 180, 255, 0.22)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.14), 0 12px 28px rgba(0,0,0,0.45), 0 0 0 1px rgba(120,140,220,0.10)',
        cursor: 'pointer',
        transition: 'opacity 600ms cubic-bezier(0.4,0,0.2,1), transform 600ms cubic-bezier(0.4,0,0.2,1)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.96)',
        pointerEvents: visible ? 'auto' : 'none',
        color: '#E8ECF4',
        fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.28em',
      }}
    >
      {/* Mini canvas with breathing PhotonOrb */}
      <span
        aria-hidden
        style={{
          width: 44,
          height: 44,
          borderRadius: 999,
          overflow: 'hidden',
          flexShrink: 0,
          display: 'block',
          position: 'relative',
        }}
      >
        <Canvas
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 2.6], fov: 38 }}
          style={{ background: 'transparent' }}
        >
          <ambientLight intensity={0.6} />
          <Suspense fallback={null}>
            <PhotonOrb
              position={[0, 0, 0]}
              scale={0.7}
              glowColor="#B8A6FF"
              coreColor="#9F86FF"
              pointCount={2200}
              seed={42}
              breathHz={0.55}
            />
          </Suspense>
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={1.1}
              luminanceThreshold={0.18}
              luminanceSmoothing={0.4}
              mipmapBlur
            />
          </EffectComposer>
        </Canvas>
      </span>
      <span style={{ position: 'relative', top: 0 }}>SOLEA</span>
    </button>
  );
}

/* ---------------------------------------------------------------------- */
/*  SUMMONED — full-screen overlay with larger orb + agent terminal stub  */
/* ---------------------------------------------------------------------- */

function SoleaSummoned({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-label="SOLEA — community companion"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(2, 6, 16, 0.62)',
        backdropFilter: 'blur(22px) saturate(170%)',
        WebkitBackdropFilter: 'blur(22px) saturate(170%)',
        animation: 'solea-fade-in 320ms cubic-bezier(0.2,0.7,0.2,1) both',
      }}
    >
      <style>{`
        @keyframes solea-fade-in { from { opacity: 0 } to { opacity: 1 } }
      `}</style>

      {/* Close affordance */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close SOLEA"
        style={{
          position: 'absolute',
          top: 22,
          right: 22,
          width: 38,
          height: 38,
          borderRadius: 999,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.18)',
          color: '#E8ECF4',
          fontSize: 18,
          fontWeight: 400,
          cursor: 'pointer',
          backdropFilter: 'blur(10px)',
        }}
      >
        ×
      </button>

      <div
        style={{
          width: 'min(520px, 88vw)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
          color: '#E8ECF4',
          fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
        }}
      >
        {/* Large breathing orb */}
        <div
          style={{
            width: 'min(320px, 70vw)',
            aspectRatio: '1',
            borderRadius: 999,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <Canvas
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 2.4], fov: 42 }}
            style={{ background: 'transparent' }}
          >
            <ambientLight intensity={0.6} />
            <Suspense fallback={null}>
              <PhotonOrb
                position={[0, 0, 0]}
                scale={0.95}
                glowColor="#B8A6FF"
                coreColor="#9F86FF"
                pointCount={6500}
                seed={42}
                breathHz={0.42}
              />
            </Suspense>
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={1.2}
                luminanceThreshold={0.16}
                luminanceSmoothing={0.4}
                mipmapBlur
              />
            </EffectComposer>
          </Canvas>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontSize: 10.5,
              letterSpacing: '0.36em',
              fontWeight: 700,
              color: 'rgba(200, 180, 255, 0.72)',
              marginBottom: 10,
            }}
          >
            SOLEA · CIVIC COMPANION
          </div>
          <h2
            style={{
              fontSize: 'clamp(24px, 3.4vw, 34px)',
              lineHeight: 1.1,
              fontWeight: 700,
              letterSpacing: '-0.018em',
              margin: 0,
              marginBottom: 14,
              color: '#F4F7FF',
            }}
          >
            I&apos;m here when you&apos;re ready.
          </h2>
          <p
            style={{
              fontSize: 14,
              lineHeight: 1.55,
              color: 'rgba(210,220,250,0.78)',
              maxWidth: 420,
              margin: '0 auto',
            }}
          >
            Soulfully aware. Community-grounded. Built to help with civic
            awareness, asset mapping, and the people behind the work.
            Voice-agent presence wakes up once deployed.
          </p>
        </div>

        {/* TODO(livekit): replace placeholder pill with LiveKit room mount.
            When connected, feed waveform RMS into PhotonOrb point-cloud
            density (audio-reactive). LiveKit token endpoint TBD. */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 18px',
            borderRadius: 999,
            border: '1px solid rgba(232, 232, 236, 0.20)',
            background: 'rgba(255,255,255,0.04)',
            fontSize: 11,
            letterSpacing: '0.24em',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'rgba(232, 232, 236, 0.74)',
          }}
        >
          <span
            aria-hidden
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: 'rgba(200, 180, 255, 0.85)',
              boxShadow: '0 0 8px rgba(200,180,255,0.6)',
            }}
          />
          Voice agent · deploying with LiveKit
        </div>
      </div>
    </div>
  );
}
