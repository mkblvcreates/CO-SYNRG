/**
 * COHESION SYNERGY v0.19 — GlassCard (White System)
 *
 * Neutral white-paper surface with hairline graphite border and generous
 * corner radius per the deck's card grammar (22px major). No dark fill,
 * no cyan glow — pigment on paper.
 */
import { ReactNode, CSSProperties } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: 'cool' | 'warm' | 'none';
  padding?: 'sm' | 'md' | 'lg';
}

const PADDING_MAP: Record<NonNullable<GlassCardProps['padding']>, string> = {
  sm: '18px',
  md: '28px',
  lg: '36px',
};

const GLOW_MAP: Record<NonNullable<GlassCardProps['glow']>, string> = {
  cool: '0 1px 0 rgba(43,43,43,0.04), 0 12px 40px rgba(3,51,255,0.06)',
  warm: '0 1px 0 rgba(43,43,43,0.04), 0 12px 40px rgba(179,178,218,0.14)',
  none: '0 1px 0 rgba(43,43,43,0.04)',
};

export function GlassCard({
  children,
  className = '',
  glow = 'none',
  padding = 'md',
}: GlassCardProps) {
  const style: CSSProperties = {
    background: 'rgba(255,255,255,0.86)',
    backdropFilter: 'blur(14px) saturate(120%)',
    WebkitBackdropFilter: 'blur(14px) saturate(120%)',
    border: '1px solid rgba(43,43,43,0.14)',
    borderRadius: '22px',
    padding: PADDING_MAP[padding],
    boxShadow: GLOW_MAP[glow],
    color: 'var(--bone)',
    position: 'relative',
  };

  return (
    <div className={`glass-card ${className}`} style={style}>
      {children}
    </div>
  );
}
