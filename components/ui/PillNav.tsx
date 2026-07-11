'use client';

import { HEADER_NAV } from '@/lib/nav';

/**
 * Simplified header pill nav — six mainline anchors only.
 * The 18 sections of the site live on one page; this nav scrolls
 * the user to the right anchor via standard browser hash behavior.
 */
export function PillNav() {
  return (
    <nav
      className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full"
      aria-label="Primary navigation"
      style={{
        background: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.20)',
        backdropFilter: 'blur(20px) saturate(170%)',
        WebkitBackdropFilter: 'blur(20px) saturate(170%)',
        borderRadius: 999,
      }}
    >
      {HEADER_NAV.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="btn-label px-4 h-9 rounded-full inline-flex items-center hover:bg-white/10 transition-colors"
          style={{ color: 'inherit' }}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
