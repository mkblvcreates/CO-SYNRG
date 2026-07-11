'use client';

import React from 'react';

/**
 * AnchorOverlay — HTML copy block that floats above the 3D canvas for a
 * given anchor section. Pure typography + frosted retina-glass blocks.
 *
 * Body copy is bold large Helvetica Neue per user direction. Less is more —
 * Steve Jobs / Zaha Hadid restraint, monumental negative space.
 */

export function AnchorOverlay({
  eyebrow,
  title,
  subtitle,
  body,
  align = 'center',
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: string;
  align?: 'center' | 'left';
  children?: React.ReactNode;
}) {
  const isCenter = align === 'center';

  return (
    <div
      style={{
        textAlign: isCenter ? 'center' : 'left',
        color: '#E6ECFF',
        fontFamily:
          '"Helvetica Neue", Helvetica, Inter, system-ui, -apple-system, sans-serif',
        margin: isCenter ? '0 auto' : undefined,
        maxWidth: 880,
      }}
    >
      {eyebrow && (
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.32em',
            fontWeight: 600,
            color: 'rgba(180,200,255,0.72)',
            marginBottom: 18,
          }}
        >
          {eyebrow}
        </div>
      )}

      <h2
        style={{
          fontSize: 'clamp(38px, 6.5vw, 84px)',
          lineHeight: 0.98,
          fontWeight: 800,
          letterSpacing: '-0.022em',
          margin: 0,
          marginBottom: subtitle || body ? 22 : 0,
          background:
            'linear-gradient(180deg, #F4F7FF 0%, #C8D7FF 70%, #8FA8E6 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          textShadow: '0 0 32px rgba(80,110,220,0.18)',
        }}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          style={{
            fontSize: 'clamp(17px, 1.6vw, 22px)',
            lineHeight: 1.35,
            fontWeight: 700,
            letterSpacing: '-0.005em',
            color: '#C8D7FF',
            margin: 0,
            marginBottom: body ? 18 : 0,
          }}
        >
          {subtitle}
        </p>
      )}

      {body && (
        <p
          style={{
            fontSize: 'clamp(15px, 1.25vw, 18px)',
            lineHeight: 1.55,
            color: 'rgba(210,220,250,0.78)',
            margin: 0,
            maxWidth: 640,
            marginLeft: isCenter ? 'auto' : 0,
            marginRight: isCenter ? 'auto' : 0,
          }}
        >
          {body}
        </p>
      )}

      {children}
    </div>
  );
}
