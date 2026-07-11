import { CSSProperties } from 'react';

interface DirectoryCardProps {
  name: string;
  category: string;
  region: string;
  description: string;
  status?: 'active' | 'pilot' | 'pending';
}

const STATUS_CONFIG: Record<
  NonNullable<DirectoryCardProps['status']>,
  { color: string; label: string }
> = {
  active: { color: '#4ade80', label: 'Active' },
  pilot: { color: '#FFE8B8', label: 'Pilot' },
  pending: { color: 'rgba(207,232,255,0.45)', label: 'Pending' },
};

export function DirectoryCard({
  name,
  category,
  region,
  description,
  status,
}: DirectoryCardProps) {
  const containerStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.12)',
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

  const nameStyle: CSSProperties = {
    fontSize: '18px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
  };

  const metaRowStyle: CSSProperties = {
    display: 'flex',
    gap: '12px',
    marginBottom: '12px',
    flexWrap: 'wrap',
  };

  const metaLabelStyle: CSSProperties = {
    fontSize: '11px',
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.5)',
    fontWeight: 500,
  };

  const descStyle: CSSProperties = {
    fontSize: '14px',
    lineHeight: 1.6,
    color: 'rgba(232,243,250,0.75)',
  };

  const statusConfig = status ? STATUS_CONFIG[status] : null;

  const statusStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 500,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: statusConfig?.color ?? 'transparent',
    flexShrink: 0,
  };

  const dotStyle: CSSProperties = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: statusConfig?.color ?? 'transparent',
    flexShrink: 0,
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div style={nameStyle}>{name}</div>
        {statusConfig && (
          <div style={statusStyle}>
            <span style={dotStyle} />
            {statusConfig.label}
          </div>
        )}
      </div>
      <div style={metaRowStyle}>
        <span style={metaLabelStyle}>{category}</span>
        <span style={{ ...metaLabelStyle, color: 'rgba(207,232,255,0.3)' }}>·</span>
        <span style={metaLabelStyle}>{region}</span>
      </div>
      <div style={descStyle}>{description}</div>
    </div>
  );
}
