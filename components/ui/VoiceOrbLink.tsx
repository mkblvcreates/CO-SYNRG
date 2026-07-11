'use client';

import Link from 'next/link';

export function VoiceOrbLink({ size = 44 }: { size?: number }) {
  return (
    <Link
      href="/#campus"
      aria-label="Open SOLEA voice terminal"
      className="rounded-full flex items-center justify-center transition-transform hover:scale-105 relative"
      style={{
        width: size, height: size,
        background: 'radial-gradient(40% 40% at 50% 35%, rgba(3,51,255,0.75), rgba(3,51,255,0.18) 60%, transparent 75%), radial-gradient(60% 60% at 50% 60%, rgba(179,50,218,0.20), transparent 75%)',
        boxShadow: '0 0 24px rgba(3,51,255,0.32), inset 0 0 8px rgba(255,255,255,0.45)',
        border: '1px solid rgba(255,255,255,0.35)',
      }}
    >
      <span className="sr-only">SOLEA</span>
      <span
        aria-hidden
        style={{
          width: size * 0.32, height: size * 0.32, borderRadius: '50%',
          background: 'rgba(255,255,255,0.85)',
          filter: 'blur(2px)',
        }}
      />
    </Link>
  );
}
