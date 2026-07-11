'use client';

import { AppLink as Link } from '@/lib/app-link';
import { CSSProperties, useState } from 'react';

interface ReliefAction {
  label: string;
  href: string;
}

interface ReliefCardProps {
  title: string;
  region: string;
  urgency: 'high' | 'medium' | 'standard';
  description: string;
  actions?: ReliefAction[];
}

const URGENCY_CONFIG: Record<
  ReliefCardProps['urgency'],
  { color: string; label: string }
> = {
  high: { color: '#ff8866', label: 'High Priority' },
  medium: { color: '#FFE8B8', label: 'Medium Priority' },
  standard: { color: 'rgba(207,232,255,0.3)', label: 'Standard' },
};

export function ReliefCard({
  title,
  region,
  urgency,
  description,
  actions = [],
}: ReliefCardProps) {
  const urgencyConfig = URGENCY_CONFIG[urgency];

  const containerStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderLeft: `3px solid ${urgencyConfig.color}`,
    borderRadius: '22px',
    padding: '24px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.28)',
  };

  const headerStyle: CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px',
    gap: '12px',
  };

  const titleStyle: CSSProperties = {
    fontSize: '18px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
  };

  const urgencyBadgeStyle: CSSProperties = {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: urgencyConfig.color,
    background: `${urgencyConfig.color}18`,
    border: `1px solid ${urgencyConfig.color}40`,
    borderRadius: '100px',
    padding: '3px 8px',
    flexShrink: 0,
  };

  const regionStyle: CSSProperties = {
    fontSize: '11px',
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.5)',
    fontWeight: 500,
    marginBottom: '12px',
  };

  const descStyle: CSSProperties = {
    fontSize: '15px',
    lineHeight: 1.65,
    color: 'rgba(232,243,250,0.82)',
    marginBottom: actions.length ? '16px' : '0',
  };

  const actionsWrapStyle: CSSProperties = {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={titleStyle}>{title}</div>
        <div style={urgencyBadgeStyle}>{urgencyConfig.label}</div>
      </div>
      <div style={regionStyle}>{region}</div>
      <div style={descStyle}>{description}</div>
      {actions.length > 0 && (
        <div style={actionsWrapStyle}>
          {actions.map((action) => (
            <ActionPill key={action.href} label={action.label} href={action.href} />
          ))}
        </div>
      )}
    </div>
  );
}

function ActionPill({ label, href }: { label: string; href: string }) {
  const [hovered, setHovered] = useState(false);

  const style: CSSProperties = {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: hovered ? '#cfe8ff' : 'rgba(207,232,255,0.7)',
    background: hovered ? 'rgba(3,51,255,0.15)' : 'rgba(255,255,255,0.06)',
    border: `1px solid ${hovered ? 'rgba(3,51,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '100px',
    padding: '5px 12px',
    textDecoration: 'none',
    transition: 'all 200ms ease',
    cursor: 'pointer',
  };

  return (
    <Link
      href={href}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {label}
    </Link>
  );
}
