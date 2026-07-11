/**
 * COHESION SYNERGY v0.19 — Color Grade Pass (White System)
 *
 * Bloom is retired. The White System reference HTMLs (Specimen Lens +
 * Kansas Living Veil) explicitly disallow glow. This pass is now
 * minimal instrument-grade tone shaping:
 *
 *   • BrightnessContrast — very subtle. Keeps whites near paper and
 *     graphite dots settled into the field.
 *   • HueSaturation — desaturate slightly so any residual cool cast
 *     from Three.js lighting neutralises toward paper white.
 *   • Vignette — lavender-tinted radial darkening at the edges (very
 *     soft) to give the world a Turrell-veil depth without spectacle.
 *
 * Grain is a DOM overlay (.world-grain) so it composites the full
 * screen including the HUD chrome, not just the canvas.
 */
'use client';
import {
  EffectComposer,
  HueSaturation,
  BrightnessContrast,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

export function ColorGrade() {
  return (
    <EffectComposer multisampling={0}>
      <HueSaturation
        blendFunction={BlendFunction.NORMAL}
        hue={0.0}
        saturation={-0.12}
      />
      <BrightnessContrast brightness={0.02} contrast={0.06} />
      <Vignette
        offset={0.42}
        darkness={0.18}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
