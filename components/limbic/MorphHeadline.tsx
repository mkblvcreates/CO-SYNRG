'use client';

/**
 * MorphHeadline — OffBit 101Bold all-caps text with randomized character
 * morph that runs on mount and on a slow loop, reading as a continuation
 * of the SanctuaryDescent boot text into the world.
 *
 * Each character in the target string is independently scrambled through
 * a set of dot/block glyphs and then resolved to its final glyph at a
 * staggered delay, so the morph reads as a wave running left→right.
 *
 * Use as a wrapper around hero h1/h2/section eyebrow text.
 */

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

const SCRAMBLE_CHARS = '▮▯▣▤▥▦▧▨▩░▒▓█▌▐■□▢▣◆◇◈◉◊';
const randChar = () =>
  SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];

interface Props {
  children: string;
  /** HTML tag to render. Defaults to span. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  /**
   * Preset shorthand for common usages:
   *   'eyebrow'  — small tracked uppercase label above a section title
   *   'headline' — large display title (OffBit 101Bold all-caps)
   *   'hero'     — mega hero h1 (OffBit 101Bold all-caps)
   */
  variant?: 'eyebrow' | 'headline' | 'hero';
  /** Total morph duration in ms. */
  duration?: number;
  /** Auto re-trigger interval in ms. 0 = only run once on mount. */
  loop?: number;
  /** Delay before first morph fires (ms). */
  startDelay?: number;
  className?: string;
  style?: CSSProperties;
  /** Force OffBit 101Bold font. Defaults to true. */
  useOffBit?: boolean;
}

/** Map variant → timing + styling presets. */
function variantPreset(variant: Props['variant']): Partial<Props> & { style?: CSSProperties } {
  if (variant === 'eyebrow') {
    return {
      duration: 900,
      startDelay: 180,
      useOffBit: true,
      style: {
        fontFamily: "'OffBit 101Bold', 'OffBit', 'Helvetica Neue', sans-serif",
        textTransform: 'uppercase',
        letterSpacing: '0.18em',
        fontSize: 12,
        fontWeight: 600,
      },
    };
  }
  if (variant === 'headline') {
    return {
      duration: 1400,
      startDelay: 340,
      useOffBit: true,
    };
  }
  if (variant === 'hero') {
    return {
      duration: 1600,
      startDelay: 420,
      useOffBit: true,
    };
  }
  return {};
}

/**
 * Compute the displayed text at progress t ∈ [0,1] for a target.
 * Each char resolves on its own schedule — chars near the front resolve
 * first, chars near the end stay scrambled longest. Stagger width is
 * scaled to the string length so longer strings still feel snappy.
 */
function morphAt(target: string, t: number): string {
  const len = target.length;
  if (len === 0) return target;
  const stagger = 0.35;            // chars take 35% of total duration to resolve
  const out: string[] = [];
  for (let i = 0; i < len; i++) {
    const ch = target[i];
    if (ch === ' ' || ch === '·' || ch === '\n' || ch === '\t') {
      out.push(ch);
      continue;
    }
    // Char i starts resolving at i/len * (1 - stagger), ends stagger later.
    const startT = (i / Math.max(1, len - 1)) * (1 - stagger);
    const endT = startT + stagger;
    if (t >= endT) {
      out.push(ch);
    } else if (t < startT) {
      out.push(randChar());
    } else {
      // Still resolving — keep scrambled, gives the "rolling" look
      out.push(randChar());
    }
  }
  return out.join('');
}

export function MorphHeadline({
  children,
  as = 'span',
  variant,
  duration,
  loop = 0,
  startDelay,
  className,
  style,
  useOffBit,
}: Props) {
  // Apply variant preset, then override with explicit props
  const preset = variantPreset(variant);
  const effDuration   = duration   ?? preset.duration   ?? 1200;
  const effStartDelay = startDelay ?? preset.startDelay ?? 120;
  const effUseOffBit  = useOffBit  ?? preset.useOffBit  ?? true;
  const effStyle: CSSProperties = { ...(preset.style ?? {}), ...(style ?? {}) };
  const target = useMemo(() => String(children ?? ''), [children]);
  const [display, setDisplay] = useState(() => target);
  const rafRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  // Pre-fill with scramble glyphs so the very first paint reads as
  // boot-up, not as the resolved string flickering for one frame.
  useEffect(() => {
    setDisplay(morphAt(target, 0));
  }, [target]);

  useEffect(() => {
    let cancelled = false;

    const runOnce = () => {
      if (cancelled) return;
      const start = performance.now();
      const step = () => {
        if (cancelled) return;
        const t = Math.min(1, (performance.now() - start) / effDuration);
        setDisplay(morphAt(target, t));
        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          setDisplay(target);
        }
      };
      rafRef.current = requestAnimationFrame(step);
    };

    // First run after startDelay
    const startId = window.setTimeout(() => {
      if (startedRef.current) return;
      startedRef.current = true;
      runOnce();
    }, effStartDelay);

    // Optional looping re-trigger
    let intervalId: number | null = null;
    if (loop > 0) {
      intervalId = window.setInterval(() => {
        runOnce();
      }, loop);
    }

    return () => {
      cancelled = true;
      clearTimeout(startId);
      if (intervalId !== null) clearInterval(intervalId);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, effDuration, loop, effStartDelay]);

  const baseFontStyle: CSSProperties = effUseOffBit
    ? {
        fontFamily: "'OffBit 101Bold', 'OffBit', 'Helvetica Neue', sans-serif",
        textTransform: 'uppercase',
        letterSpacing: '-0.012em',
      }
    : {};

  const Comp = as as keyof React.JSX.IntrinsicElements;

  return React.createElement(
    Comp,
    {
      className,
      style: { ...baseFontStyle, ...effStyle },
      'data-morph-headline': true,
      'aria-label': target,
    },
    display,
  );
}
