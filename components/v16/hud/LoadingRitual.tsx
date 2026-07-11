/**
 * COHESION SYNERGY v0.16 — Loading Ritual + Audio Gate
 *
 * boot → loading ritual → audio choice → intro
 * Audio is optional (Enter With Sound / Enter Silent), never mandatory.
 * No localStorage — Zustand state only.
 */
'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorld } from '@/lib/v16/store';
import { emit } from '@/lib/spatial-bus';

export function LoadingRitual() {
  const phase = useWorld((s) => s.phase);
  const setPhase = useWorld((s) => s.setPhase);
  const setHasAudio = useWorld((s) => s.setHasAudio);
  const enterWorld = useWorld((s) => s.enterWorld);
  const loadProgress = useWorld((s) => s.loadProgress);
  const setLoadProgress = useWorld((s) => s.setLoadProgress);
  const [pass, setPass] = useState('');
  const [passOk, setPassOk] = useState(false);
  const [passError, setPassError] = useState(false);

  // Boot → simulated asset preload → audio choice
  useEffect(() => {
    if (phase !== 'boot' && phase !== 'loading') return;
    if (phase === 'boot') {
      setPhase('loading');
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      const p = Math.min(1, elapsed / 1800);
      setLoadProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setPhase('audio_choice');
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, setPhase, setLoadProgress]);

  const handlePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass.trim().toUpperCase() === 'COHESION9') {
      setPassOk(true);
      setPassError(false);
    } else {
      setPassError(true);
    }
  };

  const enter = (withAudio: boolean) => {
    setHasAudio(withAudio);
    enterWorld();
    // Broadcast on the spatial-bus so components outside the store
    // (e.g. WorldFloatingCards) can fade in after the audio choice.
    emit('synerg:audio-toggle', { enabled: withAudio });
  };

  const visible = phase === 'boot' || phase === 'loading' || phase === 'audio_choice';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            background: 'radial-gradient(ellipse at center, rgba(179,178,218,0.10) 0%, rgba(255,255,255,1) 60%, #FFFFFF 100%)',
            color: '#1E1E1E',
            display: 'grid',
            placeItems: 'center',
            font: '400 14px/1.6 Archivo, ui-sans-serif, system-ui, sans-serif',
            letterSpacing: 0.4,
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 480, padding: '0 24px' }}>
            <div
              style={{
                fontSize: 12,
                letterSpacing: 3,
                color: 'rgba(30,30,30,0.62)',
                marginBottom: 28,
                textTransform: 'uppercase',
              }}
            >
              COHESION · WEL
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 300,
                letterSpacing: 4,
                color: '#1E1E1E',
                marginBottom: 36,
              }}
            >
              SYNERGY
            </div>

            {!passOk && (
              <form onSubmit={handlePass}>
                <div style={{ marginBottom: 16, fontSize: 12, color: 'rgba(30,30,30,0.62)', letterSpacing: 2 }}>
                  PRIVATE OPERATING ACCESS
                </div>
                <input
                  type="password"
                  value={pass}
                  onChange={(e) => { setPass(e.target.value); setPassError(false); }}
                  placeholder="passcode"
                  aria-label="passcode"
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(43,43,43,0.24)',
                    color: '#1E1E1E',
                    padding: '10px 14px',
                    width: 220,
                    textAlign: 'center',
                    letterSpacing: 4,
                    outline: 'none',
                    font: 'inherit',
                  }}
                />
                <div style={{ marginTop: 14 }}>
                  <button
                    type="submit"
                    style={{
                      background: 'transparent',
                      border: '1px solid #0333FF',
                      color: '#0333FF',
                      padding: '8px 22px',
                      letterSpacing: 3,
                      fontSize: 11,
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                    }}
                  >
                    Enter
                  </button>
                </div>
                {passError && (
                  <div style={{ marginTop: 12, color: '#B03030', fontSize: 11, letterSpacing: 2 }}>
                    Invalid passcode
                  </div>
                )}
              </form>
            )}

            {passOk && (phase === 'boot' || phase === 'loading') && (
              <div>
                <div style={{ fontSize: 11, color: 'rgba(30,30,30,0.62)', letterSpacing: 3, marginBottom: 14 }}>
                  PREPARING WORLD
                </div>
                <div
                  style={{
                    width: 220,
                    height: 1,
                    background: 'rgba(43,43,43,0.08)',
                    margin: '0 auto',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(loadProgress * 100)}%`,
                      height: '100%',
                      background: '#0333FF',
                      transition: 'width 120ms linear',
                    }}
                  />
                </div>
              </div>
            )}

            {passOk && phase === 'audio_choice' && (
              <div>
                <div style={{ fontSize: 11, color: 'rgba(30,30,30,0.62)', letterSpacing: 3, marginBottom: 22 }}>
                  HOW WOULD YOU LIKE TO ENTER
                </div>
                <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
                  <button
                    onClick={() => enter(true)}
                    style={btnStyle('#0333FF')}
                  >
                    Enter With Sound
                  </button>
                  <button
                    onClick={() => enter(false)}
                    style={btnStyle('rgba(30,30,30,0.62)')}
                  >
                    Enter Silent
                  </button>
                </div>
                <div style={{ marginTop: 18, fontSize: 10, color: 'rgba(30,30,30,0.40)', letterSpacing: 1.5 }}>
                  Audio is optional. You can toggle later.
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function btnStyle(color: string): React.CSSProperties {
  return {
    background: 'transparent',
    border: `1px solid ${color}`,
    color,
    padding: '10px 22px',
    letterSpacing: 3,
    fontSize: 11,
    cursor: 'pointer',
    textTransform: 'uppercase',
  };
}
