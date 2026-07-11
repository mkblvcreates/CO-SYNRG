'use client';

import { useEffect, useRef, useState } from 'react';
import { emit } from '@/lib/spatial-bus';

/**
 * SanctuaryDescent — v0.11 entrance ceremony.
 *
 * Replaces the v0.10 AudioGate (which had two square buttons over a black
 * surface). The descent treats arrival as a liminal James Turrell aperture
 * descent into the 3D world:
 *
 *   1. Persistent R3F canvas under this overlay holds the TurrellAperture
 *      mesh (violet → cyan gradient sphere) + the HoloCoMark v1 glyph.
 *   2. This component overlays CRT analog visuals: scanlines, dot-matrix,
 *      frame brackets, slow chromatic aberration drift.
 *   3. OffBit-Dot boot text cycles through 5 phrases, randomized
 *      character-by-character morph during transitions.
 *   4. Audio entry is an ASCII toggle pair — no buttons, no chrome.
 *      [ ▸ SOUND ON ]   [ ▸ SOUND OFF ]
 *      Blinking CRT cursor before each option.
 *   5. On click: emit synerg:audio-toggle + synerg:descent-complete,
 *      fade overlay out, allow camera dolly to begin in the canvas.
 *
 * Sandbox-safe: module-scoped flag, no storage APIs.
 */

let descentDismissed = false;

const BOOT_PHRASES = [
  'REGENERATIVE ECONOMICS.',
  'RESTORATIVE SYNERGY.',
  'EMERGE TOGETHER.',
  'INNOVATE. FACILITATE. MANIFEST.',
  'W·E·L ON OUR WAY TO GROWTH.',
];

const SCRAMBLE_CHARS = '▮▯▣▤▥▦▧▨▩░▒▓█▌▐■□▢▣◆◇◈◉◊';

/** Random char from the scramble set */
const randChar = () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];

/** Morph a string by replacing N random chars with scramble glyphs */
function scrambleAt(target: string, scrambleAmount: number): string {
  const arr = target.split('');
  const count = Math.floor(arr.length * scrambleAmount);
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * arr.length);
    if (arr[idx] !== ' ' && arr[idx] !== '·') arr[idx] = randChar();
  }
  return arr.join('');
}

export function SanctuaryDescent() {
  const [visible, setVisible] = useState(!descentDismissed);
  const [fading, setFading] = useState(false);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayText, setDisplayText] = useState(BOOT_PHRASES[0]);
  const [cursorOn, setCursorOn] = useState(true);
  const dismissedRef = useRef(false);

  // Lock scroll AND hide the underlying page content while overlay is up,
  // so the user only sees the persistent R3F canvas (TurrellAperture +
  // HoloCoMark) behind the OffBit boot text. The canvas is at z-0; we toggle
  // a data attribute on <html> and pair it with global CSS in globals.css
  // that hides main + header + footer + HUD chrome while descent is active.
  useEffect(() => {
    if (!visible) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    root.setAttribute('data-descent-active', fading ? 'fading' : 'true');
    return () => {
      root.style.overflow = prevOverflow;
      root.removeAttribute('data-descent-active');
    };
  }, [visible, fading]);

  // Phrase cycle with scramble morph between phrases. Each phrase holds
  // ~2.4s; transitions take ~0.6s of scramble.
  useEffect(() => {
    if (!visible || fading) return;
    let cancelled = false;
    let raf = 0;

    const runScramble = (fromIdx: number, toIdx: number) => {
      const from = BOOT_PHRASES[fromIdx];
      const to = BOOT_PHRASES[toIdx];
      const start = performance.now();
      const dur = 600;

      const step = () => {
        if (cancelled) return;
        const t = Math.min(1, (performance.now() - start) / dur);
        // 0..0.5 scramble from-text; 0.5..1 reveal to-text from scrambled
        let s: string;
        if (t < 0.5) {
          s = scrambleAt(from, t * 2 * 0.9);
        } else {
          s = scrambleAt(to, (1 - t) * 2 * 0.9);
        }
        // Pad to longer of the two so layout doesn't jump
        const targetLen = Math.max(from.length, to.length);
        if (s.length < targetLen) s = s.padEnd(targetLen, ' ');
        setDisplayText(s);
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          setDisplayText(to);
          setPhraseIdx(toIdx);
        }
      };
      raf = requestAnimationFrame(step);
    };

    const id = setTimeout(() => {
      const next = (phraseIdx + 1) % BOOT_PHRASES.length;
      runScramble(phraseIdx, next);
    }, 2400);

    return () => {
      cancelled = true;
      clearTimeout(id);
      cancelAnimationFrame(raf);
    };
  }, [visible, fading, phraseIdx]);

  // CRT blink — 1.0s on / 0.4s off
  useEffect(() => {
    if (!visible) return;
    let on = true;
    const tick = () => {
      on = !on;
      setCursorOn(on);
    };
    const id = setInterval(tick, 540);
    return () => clearInterval(id);
  }, [visible]);

  const dismiss = (withAudio: boolean) => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    descentDismissed = true;
    emit('synerg:audio-toggle', { enabled: withAudio });
    emit('synerg:descent-complete', { withAudio });
    setFading(true);
    setTimeout(() => setVisible(false), 1100);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Descent — choose to enter with or without ambient sound"
      data-sanctuary-descent
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        pointerEvents: fading ? 'none' : 'auto',
        opacity: fading ? 0 : 1,
        transition: 'opacity 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
        // Transparent — the persistent R3F canvas underneath shows the
        // TurrellAperture + HoloCoMark. A subtle vignette only.
        background:
          'radial-gradient(closest-side, transparent 0%, transparent 60%, rgba(4,2,18,0.50) 100%)',
        color: '#E8DFFF',
        fontFamily: "'OffBit Dot', 'OffBit', 'Courier New', monospace",
        overflow: 'hidden',
      }}
    >
      {/* CRT scanlines + dot-matrix + frame brackets — pure CSS layers */}
      <CRTOverlay fading={fading} />

      {/* MISSION-OBJECTIVE style frame brackets at the corners */}
      <FrameBrackets />

      {/* Top-left console label */}
      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 32,
          fontFamily: "'OffBit 101Bold', 'Helvetica Neue', Helvetica, sans-serif",
          fontSize: 11,
          letterSpacing: '0.28em',
          color: '#C8DCFF',
          opacity: 0.78,
          textTransform: 'uppercase',
        }}
      >
        SANCTUARY · ACT 0
      </div>
      <div
        style={{
          position: 'absolute',
          top: 28,
          right: 32,
          fontFamily: "'OffBit Dot', 'Courier New', monospace",
          fontSize: 11,
          letterSpacing: '0.22em',
          color: '#FF6B8A',
          opacity: 0.78,
          textTransform: 'uppercase',
        }}
      >
        DESCENT · 00:00:00:000
      </div>

      {/* Main content column — vertically centered */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 'clamp(10vh, 14vh, 18vh)',
          gap: '2.2rem',
        }}
      >
        {/* COHESION SYNERGY system tag */}
        <div
          style={{
            fontFamily: "'OffBit 101Bold', 'Helvetica Neue', Helvetica, sans-serif",
            fontSize: 13,
            letterSpacing: '0.42em',
            color: '#E8DFFF',
            opacity: 0.88,
            textTransform: 'uppercase',
            textShadow: '0 0 18px rgba(158, 60, 255, 0.55)',
          }}
        >
          COHESION SYNERGY
        </div>

        {/* Boot phrase cycle */}
        <div
          style={{
            fontFamily: "'OffBit Dot', 'Courier New', monospace",
            fontSize: 'clamp(18px, 2.4vw, 28px)',
            letterSpacing: '0.18em',
            color: '#FFFFFF',
            textAlign: 'center',
            minHeight: '2.4em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 1.5rem',
            maxWidth: 820,
            textShadow:
              '0 0 12px rgba(200, 164, 255, 0.85), 0 0 28px rgba(127, 79, 255, 0.55)',
            whiteSpace: 'pre',
          }}
        >
          {displayText}
        </div>

        {/* ASCII audio toggle row — no buttons, just text */}
        <div
          style={{
            display: 'flex',
            gap: 'clamp(2rem, 5vw, 4rem)',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: '1.4rem',
            fontFamily: "'OffBit 101Bold', 'Helvetica Neue', Helvetica, sans-serif",
            fontSize: 'clamp(13px, 1.4vw, 16px)',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            flexWrap: 'wrap',
            padding: '0 1.5rem',
          }}
        >
          <AsciiAudioOption
            label="SOUND ON"
            cursorOn={cursorOn}
            onClick={() => dismiss(true)}
            tint="#C8A4FF"
          />
          <AsciiAudioOption
            label="SOUND OFF"
            cursorOn={cursorOn}
            onClick={() => dismiss(false)}
            tint="#A8D6E8"
          />
        </div>

        {/* Tiny operator hint */}
        <div
          style={{
            fontFamily: "'OffBit Dot', 'Courier New', monospace",
            fontSize: 10,
            letterSpacing: '0.32em',
            color: '#8E9FB8',
            opacity: 0.62,
            marginTop: '0.4rem',
            textTransform: 'uppercase',
          }}
        >
          tap a line to enter the world
        </div>
      </div>
    </div>
  );
}

/** ASCII audio option — text-only, brackets, blinking CRT cursor, hover glow. */
function AsciiAudioOption({
  label,
  cursorOn,
  onClick,
  tint,
}: {
  label: string;
  cursorOn: boolean;
  onClick: () => void;
  tint: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.55em',
        color: hover ? '#FFFFFF' : tint,
        textShadow: hover
          ? `0 0 14px ${tint}, 0 0 28px ${tint}88`
          : `0 0 8px ${tint}66`,
        transform: hover ? 'translateY(-1px) scale(1.02)' : 'translateY(0) scale(1)',
        transition: 'color 220ms ease, text-shadow 220ms ease, transform 220ms ease',
        outline: 'none',
        userSelect: 'none',
      }}
    >
      <span style={{ opacity: 0.62 }}>[</span>
      <span style={{ opacity: cursorOn ? 1 : 0.18, transition: 'opacity 80ms linear' }}>
        ▸
      </span>
      <span>{label}</span>
      <span style={{ opacity: 0.62 }}>]</span>
    </div>
  );
}

/** Corner brackets — the MISSION-OBJECTIVE-style frame. */
function FrameBrackets() {
  const armLen = 32;
  const inset = 22;
  const stroke = 1.4;
  const color = 'rgba(200, 220, 255, 0.42)';
  const cornerStyle = (orient: 'tl' | 'tr' | 'bl' | 'br') => {
    const base: React.CSSProperties = {
      position: 'absolute',
      width: armLen,
      height: armLen,
      pointerEvents: 'none',
    };
    if (orient === 'tl') return { ...base, top: inset, left: inset, borderTop: `${stroke}px solid ${color}`, borderLeft: `${stroke}px solid ${color}` };
    if (orient === 'tr') return { ...base, top: inset, right: inset, borderTop: `${stroke}px solid ${color}`, borderRight: `${stroke}px solid ${color}` };
    if (orient === 'bl') return { ...base, bottom: inset, left: inset, borderBottom: `${stroke}px solid ${color}`, borderLeft: `${stroke}px solid ${color}` };
    return { ...base, bottom: inset, right: inset, borderBottom: `${stroke}px solid ${color}`, borderRight: `${stroke}px solid ${color}` };
  };
  return (
    <>
      <div style={cornerStyle('tl')} />
      <div style={cornerStyle('tr')} />
      <div style={cornerStyle('bl')} />
      <div style={cornerStyle('br')} />
    </>
  );
}

/** CRT visual overlay: horizontal scanlines + dot-matrix + chromatic drift. */
function CRTOverlay({ fading }: { fading: boolean }) {
  return (
    <>
      {/* Scanlines */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(255,255,255,0.06) 2px, rgba(255,255,255,0.06) 3px)',
          mixBlendMode: 'overlay',
          opacity: 0.55,
          transition: 'opacity 1100ms ease',
        }}
      />
      {/* Dot-matrix grid */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'radial-gradient(rgba(200, 220, 255, 0.10) 1px, transparent 1px)',
          backgroundSize: '5px 5px',
          mixBlendMode: 'screen',
          opacity: 0.28,
          transition: 'opacity 1100ms ease',
        }}
      />
      {/* Soft chromatic vignette */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(80% 100% at 50% 55%, transparent 32%, rgba(74, 26, 170, 0.18) 78%, rgba(2, 4, 14, 0.55) 100%)',
          mixBlendMode: 'multiply',
          opacity: fading ? 0 : 1,
          transition: 'opacity 1100ms ease',
        }}
      />
    </>
  );
}
