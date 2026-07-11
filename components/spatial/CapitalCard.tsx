import { CSSProperties } from 'react';

interface CapitalCardProps {
  tier: string;
  title: string;
  description: string;
  commitment?: string;
  terms?: string;
}

export function CapitalCard({
  tier,
  title,
  description,
  commitment,
  terms,
}: CapitalCardProps) {
  const containerStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(18,42,62,0.62), rgba(10,30,46,0.62))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,232,184,0.18)',
    borderRadius: '22px',
    padding: '36px',
    boxShadow: '0 2px 24px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,232,184,0.06)',
  };

  const tierStyle: CSSProperties = {
    fontSize: '11px',
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: 'rgba(255,232,184,0.55)',
    fontWeight: 600,
    marginBottom: '10px',
  };

  const titleStyle: CSSProperties = {
    fontSize: '24px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    lineHeight: 1.2,
    marginBottom: '14px',
  };

  const descStyle: CSSProperties = {
    fontSize: '16px',
    lineHeight: 1.65,
    color: 'rgba(232,243,250,0.82)',
    marginBottom: commitment ? '20px' : '0',
  };

  const commitmentStyle: CSSProperties = {
    fontFamily: '"Berkeley Mono", "JetBrains Mono", "Courier New", monospace',
    fontSize: '28px',
    fontWeight: 700,
    color: '#FFE8B8',
    letterSpacing: '-0.02em',
    lineHeight: 1,
    marginBottom: terms ? '8px' : '0',
    fontVariantNumeric: 'tabular-nums lining-nums',
  };

  const termsStyle: CSSProperties = {
    fontSize: '13px',
    color: 'rgba(255,232,184,0.4)',
    letterSpacing: '0.02em',
    lineHeight: 1.5,
  };

  return (
    <div style={containerStyle}>
      <div style={tierStyle}>{tier}</div>
      <div style={titleStyle}>{title}</div>
      <div style={descStyle}>{description}</div>
      {commitment && (
        <div style={commitmentStyle}>{commitment}</div>
      )}
      {terms && (
        <div style={termsStyle}>{terms}</div>
      )}
    </div>
  );
}
