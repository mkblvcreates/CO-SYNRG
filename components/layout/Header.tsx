'use client';

import Link from 'next/link';
import { CoMarkSvg } from '@/components/ui/CoMarkSvg';
import { PillNav } from '@/components/ui/PillNav';
import { MobileNav } from '@/components/layout/MobileNav';

/**
 * v0.5 — minimalist header.
 *
 * Single-page world: header text is always light over the underwater dark
 * scene. Six mainline anchors only (Hubs · CO-LABS · Wellness · Markets ·
 * Investor · Ecosystem). Full 18 sections accessible via scroll or the
 * mobile drawer's "All Sections" list.
 */
export function Header() {
  const wordColor = '#FFFFFF';
  const wordShadow = '0 1px 12px rgba(0,0,0,0.45)';

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[800]"
      style={{ paddingTop: 16, paddingBottom: 12, color: '#FFF' }}
    >
      <div className="px-4 md:px-8 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" aria-label="SYNERG home">
          <span className="md:hidden"><CoMarkSvg height={22} /></span>
          <span className="hidden md:inline"><CoMarkSvg height={28} /></span>
          <span
            style={{
              fontWeight: 900,
              fontSize: 18,
              letterSpacing: '-0.02em',
              color: wordColor,
              textShadow: wordShadow,
            }}
          >
            SYNERG
          </span>
        </Link>
        <PillNav />
        <div className="flex items-center gap-2">
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
