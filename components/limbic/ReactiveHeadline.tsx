'use client';

import { useEffect, useRef } from 'react';
import { lightTrace } from '@/lib/light-trace-bus';

/**
 * ReactiveHeadline — DOM element whose visual treatment (brightness,
 * letter-spacing, glow) modulates with the CO mark's light-tracing
 * shader intensity.
 *
 * Reads the lightTrace bus each animation frame and writes inline
 * styles directly (no React re-render) so it stays buttery at 60fps.
 *
 * Pattern: use as a wrapper around your hero h1/h2 text. Pass any
 * children — the wrapper animates the children's container.
 *
 * Visual mapping:
 *  - intensity 0.5..1.5 → text-shadow glow 0..14px
 *  - intensity 0.5..1.5 → filter brightness 0.95..1.10
 *  - sin(time * 0.7) overlay → subtle letter-spacing breath ±0.005em
 */

interface Props {
  children: React.ReactNode;
  className?: string;
  /** Glow tint; defaults to soft activation indigo */
  glow?: string;
  /** Multiplier on glow strength (defaults to 1). Larger headlines use less. */
  glowScale?: number;
  /** HTML tag to render. Defaults to span (use h1/h2/p as needed) */
  as?: keyof React.JSX.IntrinsicElements;
  style?: React.CSSProperties;
}

export function ReactiveHeadline({
  children,
  className,
  glow = 'rgba(169, 194, 255, 0.85)',
  glowScale = 1,
  as = 'span',
  style,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = ref.current;
      if (el) {
        const i = lightTrace.intensity;
        const t = lightTrace.time;
        // Map intensity (~0.4..1.6) to glow strength
        const norm = Math.max(0, Math.min(1.2, (i - 0.4) / 1.0));
        const glowPx = (1 + norm * 13) * glowScale;
        const bright = 0.95 + norm * 0.15;
        const breath = Math.sin(t * 0.7) * 0.005;
        el.style.textShadow = `0 0 ${glowPx.toFixed(2)}px ${glow}, 0 0 ${(glowPx * 2.3).toFixed(2)}px ${glow.replace('0.85', '0.35')}`;
        el.style.filter = `brightness(${bright.toFixed(3)})`;
        el.style.letterSpacing = `calc(var(--reactive-tracking, 0em) + ${breath.toFixed(4)}em)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [glow, glowScale]);

  const Tag = as as any;
  return (
    <Tag
      ref={ref as any}
      className={className}
      style={{ willChange: 'text-shadow, filter, letter-spacing', ...style }}
    >
      {children}
    </Tag>
  );
}
