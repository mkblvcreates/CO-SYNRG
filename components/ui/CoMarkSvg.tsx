'use client';

import { CO_MARK_PATH, CO_MARK_VIEWBOX } from '@/lib/co-mark-path';

/**
 * Inline chrome CO mark — exact geometry from co_mark_norm.svg.
 * Real chrome gradient: graphite -> silver -> highlight band -> graphite.
 * Visible in the global header at every breakpoint.
 */
export function CoMarkSvg({
  height = 28,
  ariaLabel = 'COHESION mark',
  id = 'co-mark',
  className,
}: {
  height?: number;
  ariaLabel?: string;
  id?: string;
  className?: string;
}) {
  const gradId = `${id}-chrome`;
  const innerId = `${id}-inner`;
  // viewBox 1000 x 379.4 — width = height * (1000/379.4) ≈ height * 2.636
  const width = Math.round(height * (1000 / 379.4));
  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      viewBox={CO_MARK_VIEWBOX}
      width={width}
      height={height}
      className={className}
      style={{ display: 'block', flexShrink: 0, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.20)) drop-shadow(0 0 1px rgba(255,255,255,0.35))' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E8E8EC" />
          <stop offset="34%" stopColor="#9FA0A6" />
          <stop offset="40%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#C9CACF" />
          <stop offset="68%" stopColor="#74767E" />
          <stop offset="100%" stopColor="#525560" />
        </linearGradient>
        <linearGradient id={innerId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.00)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
        </linearGradient>
      </defs>
      {/* Solid base so the mark is always visible regardless of gradient rendering */}
      <path d={CO_MARK_PATH} fill="#D6D8DD" fillRule="evenodd" />
      <path d={CO_MARK_PATH} fill={`url(#${gradId})`} fillRule="evenodd" />
      <path d={CO_MARK_PATH} fill={`url(#${innerId})`} fillRule="evenodd" />
      <path
        d={CO_MARK_PATH}
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth={1}
        fillRule="evenodd"
      />
    </svg>
  );
}
