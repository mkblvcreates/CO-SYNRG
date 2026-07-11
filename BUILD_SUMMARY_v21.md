# COHESION SYNERGY — synerg-next v0.21

**Date:** 2026-07-11
**Base:** v0.20 (Drift World) — /world direction reverted per explicit user review

---

## What v0.21 changes

v0.20 rebuilt `/world` from scratch as a dark "abyss" 6-anchor scroll-drift
experience and retired the 3D rotating header mark + frosted glass chrome,
citing a mobile freeze in the previous (v0.19c) White System `/world`. On
review, the v0.20 direction was rejected: the v0.19c White System world —
circular pod campus, rotating 3D hero CO-mark, nine ink/lavender specimen
orbs, white ink-on-paper water, frosted-glass "retina spatial-OS" chrome —
was correct and close to finished. v0.21 restores it, fixing the actual
freeze cause instead of routing around it by replacing the scene.

## 1. `/world` scene restored (`WorldCanvasV17`)

`app/world/page.tsx` now mounts `components/v17/WorldCanvasV17.tsx` (the
v0.19c scene: `EnvironmentV17`, `PodCampus`, `CausticFloor`, `HeroCoMark`,
`PhotonOrbs`, `SplatField`, `WaterSurfaceV17`, `ColorGrade`) plus
`SpatialNavV17` (top rail) and `WorldCardOverlayV17` (deck card modal),
in place of v0.20's `WorldCanvas`/`ScrollSpine`/`Anchor1-6` stack. The
v0.20 entry-gate discipline is unchanged: nothing 3D mounts before a pill
is pressed on `/`, direct hits to `/world` bounce to `/`, the canvas is a
`ssr:false` dynamic import.

Navigation model reverts to click-driven (nav item → camera dolly + card),
not scroll-driven — matching the original v0.19c design.

## 2. The freeze — actually fixed

Root cause: `lib/v16/store.ts` hardcoded `waterQuality: 'sim_256'`
regardless of device; `WaterSystem('sim_256')` allocates 4 half-float
256×256 render targets and runs propagate+normal passes from frame one.
Combined with GLB decode (`HeroCoMark`), `PodCampus` materials, 9
raymarched `PhotonOrbs`, and an unconditional `SplatField`, this is a
plausible synchronous mobile stall — `QualityManager` only downgrades
after 3s/60 samples, too late for an initial-mount spike.

Fix, in `components/v17/WorldCanvasV17.tsx`:
- `dpr={[1, 1.8]}` → `dpr={[1, 1.5]}`.
- Initial `WaterSystem` quality is now probed once at mount
  (`pointer: fine` + `innerWidth >= 1024` + `prefers-reduced-motion`,
  the same matchMedia pattern v0.20 already used to gate its Spark haze)
  instead of hardcoded — desktop gets `sim_256`, mobile/touch gets
  `sim_128`, reduced-motion gets `flat`.
- `SplatField` is now gated behind that same desktop-only probe.

## 3. Frosted glass restored

`app/globals.css`'s `.glass` / `.glass-tight` classes had been flattened
in the v0.19 "White System" pass into an opaque, hard-edged paper sheet
(no blur, 4px radius) — explicitly described in its own comment as
"Retina glass retired." Per explicit request, this is reverted: both
classes are translucent white (`rgba(255,255,255,0.55)`) with
`backdrop-filter: blur(28-32px) saturate(180%)`, restoring the
"retina spatial-OS / visionOS" frosted-glass read while keeping the White
System palette (graphite ink, electric indigo, lavender wash) rather than
v0.18's dark theme.

## 4. Circular, not hard-edged

Sharp L-shaped corner-bracket accents (`WorldCardOverlayV17`'s deck card,
`HeaderNavV17`'s dropdown menu) replaced with small circular indigo dots,
per "keep the curvature circular format throughout, no hard line angles."

## 5. Hero mark now visible and centered

`HeroCoMark` (and its GLB-load fallback) moved from `y = -0.55` to
`y = 1.0`. At `y = -0.55` it sat below the opaque water plane (`y = 0`)
and was invisible from every camera perspective (all of which sit above
the water looking at points above the waterline) — the mark was never
actually visible in the restored scene until this fix. It now floats
visibly above the water, centered, as the world's focal point.

## 6. 3D header mark restored

`HeaderNavV17.tsx` already imported `HeaderCoMarkV17` (the isolated,
lightweight 72×72 chrome R3F canvas — one small GLB, no water/orbs/pods)
but rendered a flat `<img src="/logo/co-mark.svg">` instead (dead import).
Swapped back. Also fixed a real, unrelated legibility bug found in the
process: several `HeaderNavV17` nav-item/dropdown text colors were still
light-on-dark (`#cbd6e4`, `#dbe4ee`, `#bccadb`, `#4aa6ff`) left over from
before `.glass-tight`'s background flipped to white in the v0.19 pass —
nav items were rendering near-invisible on the white pill. Recolored to
graphite/indigo throughout.

## Files touched

```
components/v17/WorldCanvasV17.tsx       — capability-probed water quality, DPR, SplatField gate
components/v17/scene/HeroCoMark.tsx     — repositioned above water line
components/v17/hud/HeaderNavV17.tsx     — 3D mark restored, legibility fix, circular corner dots
components/v17/hud/SpatialNavV17.tsx    — White System + frosted glass restyle
components/v17/hud/WorldCardOverlayV17.tsx — circular corner dots (was L-brackets)
app/world/page.tsx                      — mounts WorldCanvasV17 + SpatialNavV17 + WorldCardOverlayV17
app/globals.css                         — .glass / .glass-tight restored to frosted blur
CLAUDE.md                               — updated for v0.21
```

## Not touched (left as-is)

- `/` EntryGate — confirmed correct, no changes.
- Flat diligence routes and `GlobalNav` (the actual header on most flat
  routes — a separate, genuinely-flat SVG mark; swapping it to 3D would be
  new scope beyond what was requested).
- `components/world/*` (v0.20's dark drift-world) — left unmounted, not deleted.

## Known follow-up

`/standard`'s `LivingVeilCanvas` did not visibly render in manual browser
verification (flat `#B3B2DA` fill, header not visually on top, no console
errors, canvas stuck at default 300×150 internal resolution). Not caused
by this pass — file untouched. Needs verification in a real (non-automated)
browser before concluding it's actually broken.
