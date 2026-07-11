'use client';

import { AppLink as Link } from '@/lib/app-link';
import { CSSProperties, useState } from 'react';

interface PortalCardProps {
  title: string;
  eyebrow: string;
  description: string;
  href: string;
  archetype?: string;
}

export function PortalCard({
  title,
  eyebrow,
  description,
  href,
  archetype,
}: PortalCardProps) {
  const [hovered, setHovered] = useState(false);

  const cardStyle: CSSProperties = {
    display: 'block',
    textDecoration: 'none',
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: hovered
      ? '1px solid rgba(3,51,255,0.45)'
      : '1px solid rgba(255,255,255,0.12)',
    borderRadius: '22px',
    padding: '32px',
    boxShadow: hovered
      ? '0 0 24px rgba(3,51,255,0.14), 0 4px 24px rgba(0,0,0,0.38)'
      : '0 2px 16px rgba(0,0,0,0.28)',
    transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
    transition: 'transform 280ms cubic-bezier(0.22,1,0.36,1), border-color 280ms ease, box-shadow 280ms ease',
    cursor: 'pointer',
    color: '#e8f3fa',
  };

  const eyebrowStyle: CSSProperties = {
    fontSize: '11px',
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.7)',
    marginBottom: '10px',
    fontWeight: 500,
  };

  const titleStyle: CSSProperties = {
    fontSize: '24px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    lineHeight: 1.2,
    marginBottom: '12px',
  };

  const descStyle: CSSProperties = {
    fontSize: '16px',
    lineHeight: 1.65,
    color: 'rgba(232,243,250,0.82)',
    marginBottom: archetype ? '16px' : '0',
  };

  const archetypeStyle: CSSProperties = {
    fontSize: '11px',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.45)',
    marginBottom: '20px',
  };

  const arrowStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px',
    color: hovered ? '#cfe8ff' : 'rgba(207,232,255,0.6)',
    transform: hovered ? 'translateX(4px)' : 'translateX(0)',
    transition: 'transform 280ms cubic-bezier(0.22,1,0.36,1), color 280ms ease',
    fontWeight: 500,
  };

  return (
    <Link
      href={href}
      style={cardStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={eyebrowStyle}>{eyebrow}</div>
      <div style={titleStyle}>{title}</div>
      <div style={descStyle}>{description}</div>
      {archetype && <div style={archetypeStyle}>{archetype}</div>}
      <div style={arrowStyle}>
        <span>Explore</span>
        <span>→</span>
      </div>
    </Link>
  );
}
