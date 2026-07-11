# COHESION SYNERGY — synerg-next v0.22

**Date:** 2026-07-11
**Base:** v0.21 (White System world restored)

---

## What v0.22 changes

Retina spatial-OS polish pass, grounded in two references the user pointed
at directly: `cohesion-synergy-hubs.vercel.app` (target white-card deck
look) and `hashgraphvc.com` (target level of immersion for the post-entry
water experience).

### 1. Typography — Helvetica Neue throughout

`app/globals.css`'s `--font-display`/`--font-sans` were Archivo-first,
diverging from `tailwind.config.ts`'s Helvetica-only config, with ~15
components additionally hardcoding their own slightly-different `HELV`
constants. Consolidated to one Helvetica-Neue-first stack across the
brand-surface files touched this pass (`EntryGate`, `HeaderNavV17`,
`DeckPanelView`, `SpatialCard`, the rebuilt `/standard`). Flat
diligence-route hardcodes left as-is (out of scope, same precedent as v0.21).

### 2. 3D mark clipping fixed

`HeaderCoMarkV17`'s fit-to-box `target` (1.55 world units) was already
~2% larger than the visible camera frustum height *before* any rotation —
a rotating box's diagonal exceeds its longest single-axis dimension, so it
clipped through the rotation cycle. Reduced `target` to 1.1 and pulled the
camera back (`z: 2.2` → `2.6`), leaving real margin.

### 3. Entry gate — stacked frosted pills + water backdrop

All 3 entry pills now stack vertically, centered, uniform width, frosted
glass. The flat 2D `LivingVeilCanvas` background is replaced with
`components/v17/WaterBackdrop.tsx` — a new component reusing `/world`'s
water + environment engine (`WaterSystem` + `WaterSurfaceV17` +
`EnvironmentV17`, without the pod campus/orbs/splats) as a persistent
backdrop. This is a heavier mount than v0.20's "nothing 3D before commit"
rule allowed — an explicit, deliberate choice (user picked "full
hyper-realistic WaterSystem" over a lightweight alternative when asked),
mitigated with the same capability-probed water quality + DPR cap
`/world`'s canvas already uses (now factored into
`lib/v16/capabilityProbe.ts` for shared reuse), not skipped.

### 4. `/standard` rebuilt

Dropped the full-bleed `#B3B2DA` lavender veil background. New hero uses
the same `WaterBackdrop` as the entry gate. The cover panel's pillar tiles
("People First" / "Civic Innovation" / "Regenerative Systems" / "Evidence +
Impact") — present in `lib/v17/deck.ts` but previously never rendered
anywhere — now render as white frosted cards matching the deployed
reference's look. Hero text switched from white-on-dark-veil to
dark-on-light-water for legibility.

### 5. `/world` cursor-reactive lighting

`WaterSurfaceV17` and `HeroCoMark` both now read a screen-space pointer
position and apply a soft glow/rim-light term that tracks the cursor —
continuing the veil's cursor-tracking language into the 3D scene. Sourced
from R3F's own `state.pointer` (the same event pipeline that already
drives the water's ripple injection), not a separate `window`-level
listener — an earlier attempt using a custom global pointer tracker never
received the same synthetic events the automated browser testing
generated, while R3F's native pointer system did (matching the ripples,
which worked throughout). `HeroCoMark`'s glow is injected into its existing
`MeshPhysicalMaterial` via `onBeforeCompile`, preserving all PBR/env-map
lighting rather than replacing the material.

## Files touched

```
app/globals.css                          — Helvetica Neue font stack
components/entry/EntryGate.tsx            — stacked frosted pills, WaterBackdrop
components/v17/WaterBackdrop.tsx          — NEW: shared water+env backdrop
lib/v16/capabilityProbe.ts                — NEW: extracted from WorldCanvasV17
components/v17/WorldCanvasV17.tsx         — imports capabilityProbe instead of local copies
components/v17/hud/HeaderCoMarkV17.tsx    — un-clipped (target/camera), Helvetica
components/v17/hud/HeaderNavV17.tsx       — Helvetica
components/v17/DeckPanelView.tsx          — Helvetica
components/v17/SpatialCard.tsx            — Helvetica
components/v17/scene/HeroCoMark.tsx       — floats above water (prior pass), pointer rim-light
components/v17/scene/WaterSurfaceV17.tsx  — pointer-reactive highlight
app/standard/page.tsx                     — water hero, pillar cards, no lavender veil
```

## Known follow-up

- The mark's cursor-reactive rim-light is subtle in practice — its chrome
  material is dark/highly-reflective, which absorbs the additive glow term
  more than a lighter material would. Worth a visual pass if it should read
  more prominently.
- The wider Archivo/Helvetica split across flat diligence routes (not
  touched this pass) is still there — noted, not fixed.
