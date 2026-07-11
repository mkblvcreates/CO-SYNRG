'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { FrostedCard } from '@/components/ui/FrostedCard';

const SoleaOrb = dynamic(
  () => import('@/components/three/SoleaOrb').then((m) => m.SoleaOrb),
  { ssr: false }
);

type State = 'idle' | 'connecting' | 'connected' | 'error';

export function SoleaTerminal() {
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const rmsRef = useRef<number>(0);

  const roomRef = useRef<unknown | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (analyserRef.current) {
      try { analyserRef.current.disconnect(); } catch {}
      analyserRef.current = null;
    }
    if (audioCtxRef.current) {
      try { void audioCtxRef.current.close(); } catch {}
      audioCtxRef.current = null;
    }
    const room = roomRef.current as { disconnect?: () => void } | null;
    if (room && typeof room.disconnect === 'function') {
      try { room.disconnect(); } catch {}
    }
    roomRef.current = null;
    rmsRef.current = 0;
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);

  const attachAnalyser = useCallback(async (track: MediaStreamTrack) => {
    try {
      const stream = new MediaStream([track]);
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.7;
      src.connect(analyser);
      analyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / data.length);
        rmsRef.current = Math.min(1, rms * 2.4);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (e) {
      console.warn('[solea] analyser attach failed', e);
    }
  }, []);

  const connect = useCallback(async () => {
    setState('connecting');
    setError(null);
    try {
      const tokenRes = await fetch('/api/livekit/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identity: `synerg-visitor-${Date.now()}`,
          room: 'solea-orbitl-v00',
        }),
      });
      if (!tokenRes.ok) {
        const data = await tokenRes.json().catch(() => ({}));
        if (tokenRes.status === 503) {
          throw new Error('SOLEA is offline in this environment. The voice runtime is not configured for preview.');
        }
        throw new Error(data.error || `Token request failed (${tokenRes.status}).`);
      }
      const { token, url } = await tokenRes.json();
      if (!token || !url) {
        throw new Error('Voice runtime returned an incomplete response.');
      }

      const livekit = await import('livekit-client');
      const { Room, RoomEvent, Track } = livekit;
      const room = new Room({ adaptiveStream: true, dynacast: true });
      roomRef.current = room;

      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio) {
          const mediaTrack = (track as unknown as { mediaStreamTrack: MediaStreamTrack }).mediaStreamTrack;
          if (mediaTrack) void attachAnalyser(mediaTrack);
          // Attach an HTMLAudioElement so the user actually hears SOLEA.
          const el = (track as unknown as { attach: () => HTMLAudioElement }).attach();
          el.style.display = 'none';
          document.body.appendChild(el);
        }
      });

      room.on(RoomEvent.Disconnected, () => {
        setState('idle');
        cleanup();
      });

      await room.connect(url, token);
      await room.localParticipant.setMicrophoneEnabled(true);

      setState('connected');
    } catch (e) {
      cleanup();
      const msg = e instanceof Error ? e.message : 'Unknown error.';
      setError(msg);
      setState('error');
    }
  }, [attachAnalyser, cleanup]);

  const disconnect = useCallback(() => {
    cleanup();
    setState('idle');
  }, [cleanup]);

  const toggleMute = useCallback(async () => {
    const room = roomRef.current as { localParticipant?: { setMicrophoneEnabled: (b: boolean) => Promise<void> } } | null;
    if (!room?.localParticipant) return;
    const next = !muted;
    try {
      await room.localParticipant.setMicrophoneEnabled(!next);
      setMuted(next);
    } catch {}
  }, [muted]);

  const statusLabel: Record<State, string> = {
    idle: 'Ready',
    connecting: 'Connecting…',
    connected: 'Live',
    error: 'Offline',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr,1fr] gap-8 items-center">
      {/* Orb stage */}
      <div className="relative aspect-square max-w-[520px] mx-auto w-full">
        <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(3,51,255,0.18), transparent 65%)' }} />
        <div className="absolute inset-0">
          <SoleaOrb rmsRef={rmsRef} />
        </div>
      </div>

      {/* Control panel */}
      <FrostedCard>
        <div className="flex items-center gap-2 mb-3">
          <span className={`signal-dot ${state === 'connected' ? '' : 'opacity-50'}`} />
          <span className="eyebrow">SOLEA — ORBITL VOICE INTERFACE</span>
        </div>
        <h2 className="text-[28px] sm:text-[32px] font-black leading-[1.05] mb-3 tracking-tight">
          Speak with the operating intelligence.
        </h2>
        <p className="text-[14.5px] mb-5" style={{ color: 'var(--mid)' }}>
          SOLEA is the voice surface for ORBITL. Ask questions against the COHESION knowledge base,
          request partner briefs, or open an asset map view. Output remains advisory and subject
          to source and review discipline.
        </p>

        <div className="text-[12px] mb-5 flex flex-wrap gap-x-4 gap-y-1" style={{ color: 'var(--mid)' }}>
          <span>STATUS: <span style={{ color: 'var(--ink)' }} className="font-semibold">{statusLabel[state]}</span></span>
          <span>ROOM: <span style={{ color: 'var(--ink)' }} className="font-semibold">solea-orbitl-v00</span></span>
        </div>

        <div className="flex flex-wrap gap-3">
          {state !== 'connected' && (
            <button onClick={connect} disabled={state === 'connecting'} className="btn-primary">
              {state === 'connecting' ? 'Connecting…' : 'Begin Session'}
            </button>
          )}
          {state === 'connected' && (
            <>
              <button onClick={toggleMute} className="btn-ghost">
                {muted ? 'Unmute' : 'Mute'}
              </button>
              <button onClick={disconnect} className="btn-ghost">End Session</button>
            </>
          )}
        </div>

        {error && (
          <p className="mt-4 text-[13px] leading-relaxed" style={{ color: '#B332DA' }}>
            {error}
          </p>
        )}

        <p className="mt-6 text-[11.5px] leading-relaxed" style={{ color: 'var(--mid)' }}>
          Audio is processed in real time for the duration of the session only. No transcripts are
          stored client-side. SOLEA output is informational, advisory, and remains subject to
          legal, financial, and municipal review.
        </p>
      </FrostedCard>
    </div>
  );
}
