'use client';

import React from 'react';

/**
 * IconStat — small icon-led tile used as a hybrid replacement for
 * bullet lists in v0.10. Reads as a focal point inside the existing
 * FrostedCard, restores the information density that v0.9 stripped,
 * but stays atmospheric.
 *
 * Render as a 4-tile row inside a SectionCard. Icons are inline SVG
 * primitives for zero-dep, crisp scaling.
 */

export type IconName =
  | 'orbit' | 'mesh' | 'pulse' | 'shield' | 'wave' | 'crystal'
  | 'compass' | 'spark' | 'leaf' | 'aperture' | 'layers' | 'thread'
  | 'beam' | 'node' | 'arc' | 'sphere';

interface Stat {
  icon: IconName;
  label: string;
  desc: string;
}

interface Props {
  items: Stat[];
  className?: string;
}

function IconGlyph({ name }: { name: IconName }) {
  const stroke = 'rgba(220, 230, 248, 0.88)';
  const accent = 'rgba(150, 180, 230, 0.55)';
  const sw = 1.4;
  const common = { fill: 'none', stroke, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'orbit':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <ellipse cx="16" cy="16" rx="13" ry="5" {...common} />
          <circle cx="16" cy="16" r="2.6" fill={accent} stroke={stroke} strokeWidth={sw} />
          <circle cx="29" cy="16" r="1.3" fill={stroke} />
        </svg>
      );
    case 'mesh':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M4 10 L16 4 L28 10 L28 22 L16 28 L4 22 Z" {...common} />
          <path d="M4 10 L28 22 M28 10 L4 22 M16 4 L16 28" {...common} opacity="0.55" />
        </svg>
      );
    case 'pulse':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M3 16 L9 16 L12 8 L16 24 L20 12 L23 16 L29 16" {...common} />
        </svg>
      );
    case 'shield':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M16 3 L27 7 L27 16 C27 22 22 27 16 29 C10 27 5 22 5 16 L5 7 Z" {...common} />
          <path d="M11 16 L15 20 L22 12" {...common} opacity="0.85" />
        </svg>
      );
    case 'wave':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M3 12 Q9 6 16 12 T29 12" {...common} />
          <path d="M3 20 Q9 14 16 20 T29 20" {...common} opacity="0.7" />
        </svg>
      );
    case 'crystal':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M16 3 L26 12 L22 27 L10 27 L6 12 Z" {...common} />
          <path d="M16 3 L16 27 M6 12 L26 12" {...common} opacity="0.55" />
        </svg>
      );
    case 'compass':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="12" {...common} />
          <path d="M16 8 L19 16 L16 24 L13 16 Z" fill={accent} stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case 'spark':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M16 3 L18 14 L29 16 L18 18 L16 29 L14 18 L3 16 L14 14 Z" {...common} />
        </svg>
      );
    case 'leaf':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M5 27 C5 14 14 5 27 5 C27 18 18 27 5 27 Z" {...common} />
          <path d="M5 27 L20 12" {...common} opacity="0.7" />
        </svg>
      );
    case 'aperture':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="12" {...common} />
          <path d="M16 4 L22 14 M28 16 L17 18 M22 28 L14 19 M4 18 L15 17 M10 4 L17 14" {...common} opacity="0.85" />
        </svg>
      );
    case 'layers':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M16 4 L29 11 L16 18 L3 11 Z" {...common} />
          <path d="M3 16 L16 23 L29 16 M3 21 L16 28 L29 21" {...common} opacity="0.7" />
        </svg>
      );
    case 'thread':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <circle cx="7" cy="16" r="3" {...common} />
          <circle cx="25" cy="16" r="3" {...common} />
          <path d="M10 16 Q16 8 22 16 T25 16" {...common} opacity="0.7" />
        </svg>
      );
    case 'beam':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M4 28 L16 4 L28 28 Z" {...common} />
          <path d="M10 22 L22 22" {...common} opacity="0.65" />
        </svg>
      );
    case 'node':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="4" fill={accent} stroke={stroke} strokeWidth={sw} />
          <circle cx="6" cy="6" r="2" {...common} />
          <circle cx="26" cy="6" r="2" {...common} />
          <circle cx="6" cy="26" r="2" {...common} />
          <circle cx="26" cy="26" r="2" {...common} />
          <path d="M8 8 L13 13 M24 8 L19 13 M8 24 L13 19 M24 24 L19 19" {...common} opacity="0.7" />
        </svg>
      );
    case 'arc':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <path d="M4 24 A 14 14 0 0 1 28 24" {...common} />
          <circle cx="16" cy="24" r="2.4" fill={accent} stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case 'sphere':
    default:
      return (
        <svg width="28" height="28" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="12" {...common} />
          <ellipse cx="16" cy="16" rx="12" ry="4" {...common} opacity="0.7" />
          <ellipse cx="16" cy="16" rx="4" ry="12" {...common} opacity="0.55" />
        </svg>
      );
  }
}

export function IconStat({ items, className }: Props) {
  return (
    <div
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '0.85rem',
        marginTop: '1.4rem',
        marginBottom: '0.6rem',
      }}
    >
      {items.map((item, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: '0.85rem 0.95rem',
            borderRadius: 12,
            background: 'rgba(20, 30, 48, 0.22)',
            border: '1px solid rgba(200, 215, 240, 0.10)',
            backdropFilter: 'blur(14px) saturate(140%)',
            WebkitBackdropFilter: 'blur(14px) saturate(140%)',
            transition: 'transform 350ms cubic-bezier(0.2, 0, 0.1, 1), background 350ms ease, border-color 350ms ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.background = 'rgba(30, 44, 70, 0.30)';
            e.currentTarget.style.borderColor = 'rgba(200, 215, 240, 0.22)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.background = 'rgba(20, 30, 48, 0.22)';
            e.currentTarget.style.borderColor = 'rgba(200, 215, 240, 0.10)';
          }}
        >
          <IconGlyph name={item.icon} />
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'rgba(235, 240, 250, 0.94)',
            }}
          >
            {item.label}
          </div>
          <div style={{ fontSize: 12.5, lineHeight: 1.45, opacity: 0.75 }}>{item.desc}</div>
        </div>
      ))}
    </div>
  );
}
