/**
 * COHESION SYNERGY v0.18 — SpatialOS v2 Retina Card
 *
 * Shared frosted-retina glass card used by BOTH the flat site (/) and
 * the world overlay panels (/world). Consumes the v0.15 retina type
 * system from globals.css — `.glass`, `.hero-display`, `.section-display`,
 * `.eyebrow` — restored across all surfaces.
 *
 * Apple-retina scale: Helvetica Neue at display weight 800–900, generous
 * negative tracking, large leading. Monospace is reserved for small
 * "instrument" data chips (taxonomy strip, section meta) — never on
 * headings or body copy.
 *
 * Backdrop-filter blur gives the frosted-glass treatment. Works on any
 * backdrop (flat dark page OR inside the WebGL2 world).
 */
'use client';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

type Variant = 'panel' | 'tile' | 'strip' | 'hero';

export interface SpatialCardProps {
  variant?: Variant;
  numeral?: string;          // "01", "02", ...
  eyebrow?: string;          // small caps, blue
  title?: string;            // retina helvetica heading
  body?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  /** Section index for page-corner stamp (e.g. "01") */
  section?: string;
  /** SECTION 02 · EXECUTIVE FRAMEWORK style header chip */
  meta?: string;
  children?: ReactNode;
  glow?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  delay?: number;
}

// Retina White System — Helvetica Neue + IBM Plex Mono
const HELV = "'Helvetica Neue', HelveticaNeue, Helvetica, -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace";

export function SpatialCard({
  variant = 'tile',
  numeral,
  eyebrow,
  title,
  body,
  icon,
  footer,
  meta,
  section,
  children,
  glow = true,
  className,
  style,
  onClick,
  delay = 0,
}: SpatialCardProps) {
  void section;
  const padding =
    variant === 'panel' ? '40px 44px' : variant === 'hero' ? '52px 56px' : '28px 30px';
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={`glass ${className ?? ''}`}
      style={{
        position: 'relative',
        padding,
        color: '#1E1E1E',
        cursor: onClick ? 'pointer' : 'default',
        // glass class in v0.19 is a white sheet with graphite hairline + indigo activation
        ...(glow ? {} : { boxShadow: 'inset 0 1px 0 rgba(43,43,43,0.06)' }),
        ...style,
      }}
    >
      {/* hairline accent — top-left */}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          top: 0,
          left: 28,
          width: 64,
          height: 1,
          background: 'linear-gradient(90deg, rgba(3,51,255,0.85), transparent)',
          zIndex: 5,
        }}
      />

      {/* section meta chip — top-right (mono OK — data label) */}
      {meta && (
        <div
          style={{
            position: 'absolute',
            top: 20,
            right: 28,
            fontSize: 10,
            letterSpacing: '0.28em',
            color: 'rgba(30,30,30,0.62)',
            fontFamily: MONO,
            textTransform: 'uppercase',
            zIndex: 5,
          }}
        >
          {meta} <span style={{ color: '#0333FF' }}>●</span>
        </div>
      )}

      {/* header row: icon + numeral + title */}
      {(icon || numeral || title || eyebrow) && (
        <header
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 16,
            marginBottom: body || children ? 18 : 0,
          }}
        >
          {icon && (
            <div
              style={{
                width: 32,
                height: 32,
                display: 'grid',
                placeItems: 'center',
                color: '#0333FF',
                flexShrink: 0,
              }}
            >
              {icon}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            {(numeral || eyebrow) && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 8,
                }}
              >
                {numeral && (
                  <span
                    style={{
                      color: '#0333FF',
                      fontFamily: MONO,
                      fontSize: 12,
                      fontWeight: 500,
                      letterSpacing: '0.14em',
                    }}
                  >
                    {numeral}
                  </span>
                )}
                {eyebrow && (
                  <span
                    className="eyebrow"
                    style={{ color: 'rgba(30,30,30,0.62)' }}
                  >
                    {eyebrow}
                  </span>
                )}
              </div>
            )}
            {title && (
              <h3
                style={{
                  margin: 0,
                  color: '#1E1E1E',
                  fontFamily: HELV,
                  fontSize: variant === 'hero' ? 'clamp(28px, 3.4vw, 44px)' : variant === 'panel' ? 'clamp(22px, 2.6vw, 32px)' : 'clamp(18px, 1.6vw, 24px)',
                  fontWeight: 700,
                  letterSpacing: '-0.015em',
                  lineHeight: 1.08,
                }}
              >
                {title}
              </h3>
            )}
          </div>
        </header>
      )}

      {body && (
        <div
          style={{
            color: 'rgba(30,30,30,0.78)',
            fontSize: variant === 'panel' || variant === 'hero' ? 17 : 15,
            lineHeight: 1.62,
            fontFamily: HELV,
            fontWeight: 400,
            letterSpacing: '-0.003em',
          }}
        >
          {body}
        </div>
      )}

      {children}

      {footer && (
        <footer
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: '1px solid rgba(43,43,43,0.12)',
            fontSize: 11,
            letterSpacing: '0.22em',
            color: 'rgba(30,30,30,0.55)',
            fontFamily: MONO,
            textTransform: 'uppercase',
          }}
        >
          {footer}
        </footer>
      )}
    </motion.div>
  );
}

/** Retina chrome heading. Apple-Helvetica display weight, generous negative tracking. */
export function ChromeHeading({
  children,
  size = 'xl',
  align = 'left',
}: {
  children: ReactNode;
  size?: 'lg' | 'xl' | 'xxl';
  align?: 'left' | 'center';
}) {
  const fontSize =
    size === 'xxl'
      ? 'clamp(56px, 7vw, 112px)'
      : size === 'xl'
      ? 'clamp(36px, 4.5vw, 64px)'
      : 'clamp(28px, 3.4vw, 44px)';
  return (
    <h1
      style={{
        fontFamily: HELV,
        fontSize,
        fontWeight: size === 'xxl' ? 800 : 700,
        letterSpacing: size === 'xxl' ? '-0.03em' : '-0.02em',
        lineHeight: size === 'xxl' ? 0.94 : 1.02,
        margin: 0,
        textAlign: align,
        // v0.19 — graphite ink on paper, no gradient sheen
        color: '#1E1E1E',
      }}
    >
      {children}
    </h1>
  );
}

/** Eyebrow taxonomy strip — mono data labels framed in retina frosted pill. */
export function TaxonomyStrip({
  items,
  style,
}: {
  items: string[];
  style?: React.CSSProperties;
}) {
  return (
    <div
      className="glass-tight"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        maxWidth: '100%',
        boxSizing: 'border-box',
        rowGap: 10,
        columnGap: 18,
        padding: '14px 20px',
        // A full pill (999px) clips wrapped lines against its own rounded
        // ends on narrow viewports — a moderate radius wraps cleanly at
        // any width instead.
        borderRadius: 18,
        fontFamily: MONO,
        fontSize: 11,
        letterSpacing: '0.24em',
        color: 'rgba(30,30,30,0.72)',
        textTransform: 'uppercase',
        flexWrap: 'wrap',
        ...style,
      }}
    >
      {items.map((it, i) => (
        <span key={it} style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}>
          <span>{it}</span>
          {i < items.length - 1 && <span style={{ color: 'rgba(43,43,43,0.28)' }}>|</span>}
        </span>
      ))}
    </div>
  );
}

/** Retina pill CTA — primary (accent fill) or ghost (hairline). */
export function RetinaCta({
  href,
  children,
  variant = 'primary',
  onClick,
}: {
  href?: string;
  children: ReactNode;
  variant?: 'primary' | 'ghost';
  onClick?: () => void;
}) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    height: 48,
    padding: '0 24px',
    borderRadius: 999,
    fontFamily: HELV,
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    textDecoration: 'none',
    transition: 'transform 0.25s ease, box-shadow 0.25s ease, background 0.25s ease',
    cursor: 'pointer',
  };
  const primary: React.CSSProperties = {
    background: '#0333FF',
    color: '#FFFFFF',
    border: '1px solid rgba(3,51,255,0.4)',
  };
  const ghost: React.CSSProperties = {
    background: '#FFFFFF',
    color: '#1E1E1E',
    border: '1px solid rgba(43,43,43,0.24)',
  };
  const style = { ...base, ...(variant === 'primary' ? primary : ghost) };
  const Inner = (
    <>
      <span>{children}</span>
      <span aria-hidden style={{ display: 'inline-block' }}>→</span>
    </>
  );
  if (href) {
    return (
      <a href={href} style={style} onClick={onClick}>
        {Inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} style={{ ...style, border: style.border }}>
      {Inner}
    </button>
  );
}

/** Inline retina copyright strip — bottom of flat deck home only. */
export function RetinaCopyrightStrip() {
  return (
    <div
      role="contentinfo"
      style={{
        marginTop: 80,
        padding: '32px 24px 40px',
        borderTop: '1px solid rgba(43,43,43,0.12)',
        fontFamily: HELV,
        fontSize: 12,
        color: 'rgba(30,30,30,0.62)',
        letterSpacing: '0.04em',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        maxWidth: 1280,
        margin: '80px auto 0',
      }}
    >
      <span>© 2026 WEL + COHESION — All rights reserved</span>
      <span style={{ color: 'rgba(30,30,30,0.4)' }}>
        Regenerative civic infrastructure · Concept preview
      </span>
    </div>
  );
}
