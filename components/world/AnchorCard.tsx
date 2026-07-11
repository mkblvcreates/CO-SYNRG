'use client';

/**
 * AnchorCard — retina glass spatial card overlay for v0.13 anchors.
 *
 * Composes:
 *   - FrostedCard (retina backdrop blur, edge gradient, light sweep, grain)
 *   - Eyebrow + gradient title (kept clean, NO bionic on display type)
 *   - BionicText body (boost 0.30 — visible, not jarring)
 *   - Optional SectionCTA (Apple-style pill button pair)
 *
 * Positioning follows the v.10 climax pattern:
 *   - Card offset-left on desktop so the photon-orb cluster on the right
 *     remains visible behind/around it.
 *   - Centered on mobile.
 *
 * Pure HTML overlay — sits above the persistent WorldCanvas via the
 * ScrollSpine. No canvas, no Three.js inside this file.
 */

import React from 'react';
import { FrostedCard } from '@/components/ui/FrostedCard';
import { BionicText } from '@/components/limbic/BionicText';
import { SectionCTA } from '@/components/spatial/SectionCTA';

interface CtaPair {
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  caption?: string;
}

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: string;
  /** v.10 climax offset: 'left' pins the card to the left third so orbs on
   *  the right side remain visible. 'center' is for moments where the world
   *  goes wide. */
  position?: 'left' | 'center' | 'right';
  cta?: CtaPair;
  /** Optional child node injected before the CTA — for stat strips, glyph
   *  rows, framework chips, etc. */
  children?: React.ReactNode;
}

export function AnchorCard({
  eyebrow,
  title,
  subtitle,
  body,
  position = 'left',
  cta,
  children,
}: Props) {
  // Card is centered in the spine slot on mobile; offset on desktop via the
  // outer flex justify-content. We rely on the AnchorOverlay's parent grid
  // and a media-query for the offset behavior.
  const isLeft = position === 'left';
  const isRight = position === 'right';

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: isLeft
          ? 'flex-start'
          : isRight
            ? 'flex-end'
            : 'center',
        padding: '0 clamp(16px, 4vw, 56px)',
      }}
    >
      <FrostedCard
        style={{
          width: 'min(560px, 100%)',
          maxWidth: 560,
          color: '#F4F7FF',
        }}
      >
        {eyebrow && (
          <div
            style={{
              fontSize: 11,
              letterSpacing: '0.32em',
              fontWeight: 700,
              color: 'rgba(190, 205, 255, 0.78)',
              marginBottom: 14,
              textTransform: 'uppercase',
            }}
          >
            {eyebrow}
          </div>
        )}

        <h2
          style={{
            fontSize: 'clamp(30px, 4.4vw, 54px)',
            lineHeight: 1.02,
            fontWeight: 800,
            letterSpacing: '-0.022em',
            margin: 0,
            marginBottom: subtitle || body ? 18 : 0,
            color: '#F8FAFF',
            // No background-clip gradient on cards — the FrostedCard already
            // carries the chrome edge. Keep the headline pure white-ink so it
            // reads cleanly through the glass.
            textShadow: '0 1px 18px rgba(0, 10, 40, 0.35)',
            fontFamily:
              '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
          }}
        >
          {title}
        </h2>

        {subtitle && (
          <p
            style={{
              fontSize: 'clamp(15px, 1.45vw, 19px)',
              lineHeight: 1.35,
              fontWeight: 600,
              letterSpacing: '-0.005em',
              color: 'rgba(220, 230, 255, 0.92)',
              margin: 0,
              marginBottom: body ? 14 : 0,
              fontFamily:
                '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
            }}
          >
            <BionicText boost={0.3}>{subtitle}</BionicText>
          </p>
        )}

        {body && (
          <p
            style={{
              fontSize: 'clamp(14px, 1.15vw, 16px)',
              lineHeight: 1.6,
              color: 'rgba(210, 222, 250, 0.82)',
              margin: 0,
              fontFamily:
                '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
            }}
          >
            <BionicText boost={0.3}>{body}</BionicText>
          </p>
        )}

        {children}

        {cta && (
          <SectionCTA
            primary={cta.primary}
            secondary={cta.secondary}
            caption={cta.caption}
          />
        )}
      </FrostedCard>
    </div>
  );
}
