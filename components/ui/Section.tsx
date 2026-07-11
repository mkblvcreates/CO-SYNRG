import React from 'react';
import { MorphHeadline } from '@/components/limbic/MorphHeadline';

export function Section({
  id,
  eyebrow,
  headline,
  body,
  children,
  className = '',
  invert,
}: {
  id?: string;
  eyebrow?: string;
  headline?: string;
  body?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  invert?: boolean;
}) {
  return (
    <section
      id={id}
      className={`relative py-20 sm:py-28 px-5 sm:px-8 ${className}`}
      style={invert ? { background: 'var(--ink)', color: 'var(--bg)' } : undefined}
    >
      <div className="max-w-7xl mx-auto">
        {(eyebrow || headline) && (
          <div className="mb-12 max-w-3xl">
            {/* v0.11 — transition eyebrows + headlines get OffBit 101Bold
               with randomized char morph on mount. The morph fires once
               per section and resolves to the final text. */}
            {eyebrow && (
              <div className="eyebrow mb-3">
                <MorphHeadline as="span" duration={900} startDelay={180}>
                  {eyebrow}
                </MorphHeadline>
              </div>
            )}
            {headline && (
              <h2 className="section-display">
                <MorphHeadline
                  as="span"
                  duration={1400}
                  startDelay={340}
                  useOffBit={false}
                  style={{
                    fontFamily: "'OffBit 101Bold', 'OffBit', inherit",
                    textTransform: 'uppercase',
                    display: 'inline-block',
                  }}
                >
                  {headline}
                </MorphHeadline>
              </h2>
            )}
            {body && (
              <p className="mt-6 text-[17px] leading-[1.55]" style={{ color: invert ? 'rgba(255,255,255,0.78)' : 'var(--mid)' }}>
                {body}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function PageHero({
  eyebrow,
  headline,
  subhead,
  children,
}: {
  eyebrow?: string;
  headline: string;
  subhead?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative px-5 sm:px-8 pt-32 sm:pt-40 pb-16 lavender-wash">
      <div className="max-w-7xl mx-auto">
        {eyebrow && <div className="eyebrow mb-4">{eyebrow}</div>}
        <h1 className="hero-display" style={{ maxWidth: 1100 }}>{headline}</h1>
        {subhead && (
          <p className="mt-6 text-[18px] sm:text-[20px] leading-[1.5]" style={{ maxWidth: 760, color: 'var(--mid)' }}>
            {subhead}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
