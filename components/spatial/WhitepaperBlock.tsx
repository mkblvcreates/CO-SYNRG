import { ReactNode, CSSProperties } from 'react';

interface WhitepaperBlockProps {
  section: string;
  title: string;
  children: ReactNode;
}

export function WhitepaperBlock({ section, title, children }: WhitepaperBlockProps) {
  const outerStyle: CSSProperties = {
    display: 'flex',
    gap: '40px',
    alignItems: 'flex-start',
    padding: '40px 0',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  };

  const sectionNumStyle: CSSProperties = {
    fontFamily: '"Berkeley Mono", "JetBrains Mono", "Courier New", monospace',
    fontSize: '13px',
    fontWeight: 500,
    color: 'rgba(3,51,255,0.65)',
    letterSpacing: '0.16em',
    lineHeight: 1,
    flexShrink: 0,
    width: '48px',
    paddingTop: '6px',
    fontVariantNumeric: 'tabular-nums',
  };

  const bodyColStyle: CSSProperties = {
    flex: 1,
    minWidth: 0,
  };

  const titleStyle: CSSProperties = {
    fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
    fontSize: '24px',
    fontWeight: 600,
    color: '#f5fbff',
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
    marginBottom: '20px',
  };

  const contentStyle: CSSProperties = {
    fontFamily: '"Iowan Old Style", "Charter", "Georgia", "Times New Roman", serif',
    fontSize: '17px',
    lineHeight: 1.75,
    color: 'rgba(232,243,250,0.82)',
    // Allow child paragraphs and lists to inherit
  };

  return (
    <div style={outerStyle}>
      <div style={sectionNumStyle}>{section}</div>
      <div style={bodyColStyle}>
        <h2 style={titleStyle}>{title}</h2>
        <div style={contentStyle}>{children}</div>
      </div>
    </div>
  );
}
