'use client';

import { useEffect, useRef } from 'react';
import { FrostedCard } from '@/components/ui/FrostedCard';
import type { SectionAnchor } from '@/lib/sections';
import styles from './SectionCard.module.css';

/**
 * SectionCard — 3D-aware spatial card overlay.
 *
 * Each card pins the viewport, anchored to a section. The 3D canvas
 * stays underneath as the persistent world; the card floats in front
 * with subtle parallax (translateZ + rotateY based on scroll velocity
 * + small idle tilt) to give the feeling of existing in the same
 * world as the chrome CO mark.
 *
 * Layered effects (see SectionCard.module.css):
 *   - backdrop-filter blur(36px) saturate(190%)
 *   - chrome edge gradient border
 *   - inset chromatic glow
 *   - animated 30° light sweep
 *   - fractal noise overlay
 *   - reflective top-edge highlight
 *
 * Light-mode + dark-mode handled by the FrostedCard global classes.
 */

interface Props {
  section: SectionAnchor;
  children: React.ReactNode;
  /** If true, card is full-width on desktop too (used by ecosystem grid + campus climax) */
  wide?: boolean;
  /** If true, card flush-centered (e.g. hero, campus climax) */
  center?: boolean;
  /** If supplied, replaces the default eyebrow + h2 title slot with a custom node */
  renderHeader?: React.ReactNode;
  /** Optional extra className appended to the outer section wrap (e.g. 'climax-pin') */
  extraClassName?: string;
}

export function SectionCard({ section, children, wide = false, center = false, renderHeader, extraClassName }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // Parallax: read scroll velocity → translate Z + tilt
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0;
    let lastY = window.scrollY;
    let velocity = 0;

    const loop = () => {
      const y = window.scrollY;
      velocity = velocity * 0.85 + (y - lastY) * 0.15;
      lastY = y;
      const el = innerRef.current;
      if (el) {
        const tilt = Math.max(-3, Math.min(3, velocity * 0.06));
        el.style.transform = `perspective(1200px) rotateY(${tilt}deg) translateZ(0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const sideClass = center
    ? styles.center
    : section.side === 'right'
      ? styles.right
      : section.side === 'left'
        ? styles.left
        : styles.center;

  return (
    <section
      id={section.hash || undefined}
      className={`${styles.sectionWrap} ${wide ? styles.wide : ''} ${extraClassName ?? ''}`.trim()}
      ref={ref}
      data-section-index={section.index}
    >
      <div className={`${styles.cardSlot} ${sideClass}`}>
        <div ref={innerRef} className={styles.parallax}>
          <FrostedCard
            signal={section.accent === 'signal'}
            className={`${styles.card} ${section.accent === 'crown' ? styles.crown : ''}`}
          >
            {renderHeader ?? (
              <>
                <div className={styles.eyebrow}>{section.eyebrow}</div>
                <h2 className={styles.title}>{section.title}</h2>
              </>
            )}
            <div className={styles.body}>{children}</div>
          </FrostedCard>
        </div>
      </div>
    </section>
  );
}
