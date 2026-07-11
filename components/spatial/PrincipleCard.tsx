import { CSSProperties } from 'react';

interface PrincipleCardProps {
  index: number;
  title: string;
  description: string;
}

export function PrincipleCard({ index, title, description }: PrincipleCardProps) {
  const containerStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '22px',
    padding: '20px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.28)',
    position: 'relative',
  };

  const indexStyle: CSSProperties = {
    fontFamily: '"Berkeley Mono", "JetBrains Mono", "Courier New", monospace',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.14em',
    color: '#0333FF',
    marginBottom: '10px',
    fontVariantNumeric: 'tabular-nums',
    opacity: 0.85,
  };

  const titleStyle: CSSProperties = {
    fontSize: '18px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
    marginBottom: '10px',
  };

  const descStyle: CSSProperties = {
    fontSize: '14px',
    lineHeight: 1.65,
    color: 'rgba(232,243,250,0.75)',
  };

  const indexStr = index < 10 ? `0${index}` : `${index}`;

  return (
    <div style={containerStyle}>
      <div style={indexStyle}>{indexStr}</div>
      <div style={titleStyle}>{title}</div>
      <div style={descStyle}>{description}</div>
    </div>
  );
}
