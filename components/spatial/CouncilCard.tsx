import { CSSProperties } from 'react';

interface CouncilCardProps {
  name: string;
  role: string;
  affiliation: string;
  bio: string;
  imageUrl?: string;
}

export function CouncilCard({
  name,
  role,
  affiliation,
  bio,
  imageUrl,
}: CouncilCardProps) {
  const containerStyle: CSSProperties = {
    background: 'linear-gradient(180deg, rgba(15,40,60,0.55), rgba(8,28,42,0.55))',
    backdropFilter: 'blur(28px) saturate(160%)',
    WebkitBackdropFilter: 'blur(28px) saturate(160%)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '22px',
    padding: '24px',
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-start',
    boxShadow: '0 2px 16px rgba(0,0,0,0.28)',
  };

  const avatarStyle: CSSProperties = {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    flexShrink: 0,
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.14)',
    background: 'linear-gradient(135deg, rgba(3,51,255,0.22), rgba(179,178,218,0.15))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const avatarImgStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  };

  const avatarInitialStyle: CSSProperties = {
    fontSize: '28px',
    fontWeight: 600,
    color: 'rgba(207,232,255,0.55)',
    letterSpacing: '-0.02em',
    userSelect: 'none',
  };

  const contentStyle: CSSProperties = {
    flex: 1,
    minWidth: 0,
  };

  const nameStyle: CSSProperties = {
    fontSize: '18px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    marginBottom: '4px',
    lineHeight: 1.25,
  };

  const roleStyle: CSSProperties = {
    fontSize: '13px',
    fontWeight: 500,
    color: 'rgba(207,232,255,0.7)',
    marginBottom: '2px',
  };

  const affiliationStyle: CSSProperties = {
    fontSize: '12px',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'rgba(207,232,255,0.4)',
    marginBottom: '12px',
  };

  const bioStyle: CSSProperties = {
    fontSize: '14px',
    lineHeight: 1.6,
    color: 'rgba(232,243,250,0.72)',
  };

  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <div style={containerStyle}>
      <div style={avatarStyle}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} style={avatarImgStyle} />
        ) : (
          <span style={avatarInitialStyle}>{initial}</span>
        )}
      </div>
      <div style={contentStyle}>
        <div style={nameStyle}>{name}</div>
        <div style={roleStyle}>{role}</div>
        <div style={affiliationStyle}>{affiliation}</div>
        <div style={bioStyle}>{bio}</div>
      </div>
    </div>
  );
}
