'use client';

import { useState } from 'react';
import { HEADER_NAV } from '@/lib/nav';
import { SECTIONS } from '@/lib/sections';
import { CoMarkSvg } from '@/components/ui/CoMarkSvg';

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="md:hidden rounded-full flex items-center justify-center"
        style={{
          width: 40, height: 40,
          background: 'rgba(255,255,255,0.10)',
          border: '1px solid rgba(255,255,255,0.20)',
          backdropFilter: 'blur(20px) saturate(170%)',
          WebkitBackdropFilter: 'blur(20px) saturate(170%)',
          color: '#FFF',
        }}
      >
        <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden>
          <rect y="0" width="18" height="1.6" rx="0.8" fill="currentColor" />
          <rect y="6.2" width="18" height="1.6" rx="0.8" fill="currentColor" />
          <rect y="12.4" width="18" height="1.6" rx="0.8" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <div className="md:hidden fixed inset-0 z-[1000]" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0"
            style={{ background: 'rgba(11,13,16,0.65)', backdropFilter: 'blur(12px)' }}
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute right-0 top-0 bottom-0 w-[86%] max-w-[360px] p-5 overflow-y-auto"
            style={{
              background: 'rgba(18,22,30,0.92)',
              borderLeft: '1px solid rgba(255,255,255,0.10)',
              color: '#FFF',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <CoMarkSvg height={20} />
                <span style={{ fontWeight: 900, letterSpacing: '-0.02em' }}>SYNERG</span>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-2xl">×</button>
            </div>

            <div className="eyebrow mb-3" style={{ color: 'rgba(255,255,255,0.65)' }}>Mainline</div>
            <ul className="mb-6">
              {HEADER_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block py-2 text-[16px] font-semibold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="eyebrow mb-3" style={{ color: 'rgba(255,255,255,0.65)' }}>All Sections</div>
            <ul>
              {SECTIONS.map((s) => (
                <li key={s.index}>
                  <a
                    href={s.hash ? `/#${s.hash}` : '/'}
                    onClick={() => setOpen(false)}
                    className="block py-1.5 text-[14px]"
                    style={{ color: 'rgba(255,255,255,0.82)' }}
                  >
                    <span style={{ opacity: 0.55, marginRight: 8 }}>{String(s.index).padStart(2, '0')}</span>
                    {s.title.length > 38 ? s.title.slice(0, 38) + '…' : s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
