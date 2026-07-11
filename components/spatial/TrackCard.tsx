import { CSSProperties } from 'react';

interface TrackCardProps {
  number: string;
  title: string;
  description: string;
  tags?: string[];
}

export function TrackCard({ number, title, description, tags = [] }: TrackCardProps) {
  const containerStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '22px',
    padding: '32px',
    display: 'flex',
    gap: '28px',
    alignItems: 'flex-start',
    boxShadow: '0 2px 16px rgba(0,0,0,0.28)',
  };

  const numberStyle: CSSProperties = {
    fontSize: '60px',
    fontWeight: 700,
    color: '#0333FF',
    opacity: 0.7,
    lineHeight: 1,
    letterSpacing: '-0.03em',
    flexShrink: 0,
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  };

  const contentStyle: CSSProperties = {
    flex: 1,
    minWidth: 0,
  };

  const titleStyle: CSSProperties = {
    fontSize: '24px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    marginBottom: '10px',
    lineHeight: 1.2,
  };

  const descStyle: CSSProperties = {
    fontSize: '16px',
    lineHeight: 1.65,
    color: 'rgba(232,243,250,0.82)',
    marginBottom: tags.length ? '16px' : '0',
  };

  const tagsWrapStyle: CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  };

  const tagStyle: CSSProperties = {
    fontSize: '11px',
    fontWeight: 500,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.7)',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '100px',
    padding: '4px 10px',
  };

  return (
    <div style={containerStyle}>
      <div style={numberStyle}>{number}</div>
      <div style={contentStyle}>
        <div style={titleStyle}>{title}</div>
        <div style={descStyle}>{description}</div>
        {tags.length > 0 && (
          <div style={tagsWrapStyle}>
            {tags.map((tag) => (
              <span key={tag} style={tagStyle}>{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
