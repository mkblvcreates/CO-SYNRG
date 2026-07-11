# COHESION SYNERGY — synerg-next v0.21 (White System world, restored)

**v0.21 supersedes v0.20's /world direction.** v0.20 replaced the v0.19c
White System `/world` (circular pod campus, rotating 3D hero CO-mark, nine
ink/lavender specimen orbs, white ink-on-paper water, click+card nav) with
an unrelated dark "abyss" 6-anchor scroll-drift world, and retired the 3D
header mark + frosted glass chrome. Per explicit user direction, v0.21
restores the v0.19c `/world` scene and frosted-glass chrome — kept behind
v0.20's proven safe-mount gating (entry gate first, nothing 3D before a
pill press, direct `/world` hits bounce to `/`) rather than reopening the
freeze it originally caused. See "What changed in v0.21" below before
touching `/world` or chrome again.

**Boot phrase:** YOUR BELIEF IS THE ENTRY POINT.

Next.js 14 app, static export (`output: 'export'` → `out/`), deployed to Vercel.
three.js ^0.180 + @react-three/fiber 8 + drei + postprocessing + @sparkjsdev/spark 2.0 (Gaussian splats) + GSAP + Lenis + Zustand + Framer Motion.

## Commands

```bash
npm install
npx tsc --noEmit --pretty false     # must stay clean
NEXT_TELEMETRY_DISABLED=1 npm run build   # static export → out/
npm run dev                          # manual test at localhost:3000
npx vercel deploy --prod             # deploy (project: cohesion-synergy-hubs)
```

## Architecture (v0.21)

```
/            EntryGate landing — ALWAYS first. Zero 3D mounts.
             Pills: ENTER WORLD · SOUND ON | ENTER WORLD · SOUND OFF
                    STANDARD WEB EXPERIENCE (centered underneath)
             WebGL2 probe → unsupported devices get Standard as primary.
/world       White System spatial world (v0.19c, restored). Gate-protected:
             direct hits bounce to / (module state, no storage).
/standard    2D fallback. Hero = Living Veil specimen field (WebGL1).
             Deck panels on a white paper sheet below.
/whitepaper, /partnership, /investor-portal, /community-asset-map,
/ecosystem/* — flat diligence routes, unchanged.
```

### /world component tree (v0.21 — White System, restored)

```
app/world/page.tsx
  <WorldCanvasV17>                    components/v17/WorldCanvasV17.tsx
    <EnvironmentV17 />                white sky, lavender veil, near-white fog
    <CameraRig />                     lerps toward lib/v16/perspectives.ts waypoint
    <PodCampus />                     6 pods in circular arrangement + connectors
    <CausticFloor />
    <HeroCoMark />                    rotating 3D CO-mark GLB, floats above water (y=1.0)
    <PhotonOrbs />                    9 ink/lavender raymarched specimen orbs (WEL9)
    <SplatField />                    desktop-only, gated by capability probe
    <WaterSurfaceV17 />               white ink-on-paper heightfield water
    <ColorGrade />                    no Bloom — subtle contrast + lavender vignette
  <SpatialNavV17 />                   frosted-glass top rail, click → camera + card
  <WorldCardOverlayV17 />             deck panel modal, frosted glass, circular corner dots
```

Navigation is **click-driven**, not scroll-driven: `SpatialNavV17` sets
Zustand `progress` to the clicked item's `lib/v16/perspectives.ts` waypoint
and opens the matching card via `lib/v17/deck.ts`; `CameraRig` eases toward
it every frame. Do not reintroduce scroll-driven camera on `/world` without
discussion — that was the v0.20 model and was explicitly reverted.

**Freeze root cause (fixed, not routed around):** the original v0.19c
freeze was `lib/v16/store.ts` hardcoding `waterQuality: 'sim_256'`
regardless of device, combined with an unconditional `SplatField` mount —
compounded with GLB decode + PodCampus materials + 9 raymarched orbs all
constructing in the same frame, `QualityManager` can't react in time (it
only downgrades after 3s/60 samples). `WorldCanvasV17` now probes
`matchMedia('(pointer: fine)')` + `innerWidth >= 1024` +
`prefers-reduced-motion` once at mount (same pattern the old v0.20 code
used to gate its own Spark haze) to pick a safe initial water quality and
to gate `SplatField` to desktop-only. DPR capped `[1, 1.5]`. Do not revert
to a hardcoded high-quality default.

### Key files

- `components/entry/EntryGate.tsx` — landing gate. Unchanged, confirmed fine.
- `components/veil/LivingVeilCanvas.tsx` — v5 Living Veil port, `/standard`.
- `components/v17/WorldCanvasV17.tsx` — the `/world` scene (canonical 3D path).
- `components/v17/hud/SpatialNavV17.tsx` — `/world`'s nav (frosted `.glass-tight`).
- `components/v17/hud/HeaderNavV17.tsx` — flat-route + `/standard` nav; renders
  the small isolated `HeaderCoMarkV17` 3D mark (72×72 canvas, not the heavy scene).
- `components/world/*` — v0.20's dark drift-world stack. Superseded, left
  unmounted rather than deleted. Do not remount on `/world`.
- `lib/v16/store.ts` — Zustand world store (`enteredWorld`, `hasAudio`, `progress`,
  `waterQuality`, phase).
- `lib/v16/perspectives.ts` — 7 named camera waypoints (arrival → onramp).
- `lib/v17/deck.ts` — verbatim deck content registry (flat + world copy),
  each panel bound to a `perspectiveId`.
- `components/layout/ChromeGate.tsx` — suppresses legacy flat chrome
  (`GlobalNav`/`AnnouncementBar`/`GlobalFooter`) on `/`, `/world`, `/standard`.

## Hard rules (carried v0.12 → v0.21 — enforce)

- NO localStorage / sessionStorage / cookies / indexedDB. Module-scope +
  React/Zustand state only.
- WebGL2 primary for /world. WebGPU never required. /standard must run on
  WebGL1.
- DPR cap [1, 1.5] on the world canvas. Initial water quality + SplatField
  must stay capability-probed, never hardcoded high (see freeze note above).
- 9 orbs canonical (WEL9). "SYNERGY" always spelled fully.
- Forbidden copy words: revolutionary · futuristic · moonshot · guaranteed ·
  neon · mystical · once-in-a-lifetime · sci-fi · cyberpunk · crypto.
- Never name external reference/inspiration sites in code, comments, or UI.
- Do not remove flat routes.
- **v0.21 reversal:** the 3D rotating header mark (`HeaderCoMarkV17`) and
  frosted-glass chrome (`.glass` / `.glass-tight` — translucent white +
  backdrop-filter blur, restored from the v0.18 definition) are back by
  explicit request. Chrome should read "retina spatial-OS / visionOS
  frosted glass" — translucent blurred pills, circular/soft corner
  registration (small dots, not L-shaped brackets), rounded card corners.
  Do not flatten these back to opaque hard-edged sheets without asking.
- Palette: #FFFFFF · #0333FF · #B3B2DA · #2B2B2B · #1E1E1E.

## Known follow-up (flagged, not yet fixed)

- `/standard`'s `LivingVeilCanvas` did not visibly paint in manual browser
  testing (renders as a flat `#B3B2DA` fill; header chrome not visually
  appearing on top despite being present in the DOM/accessibility tree, no
  console errors). Not caused by v0.21's changes — `/standard` was not
  touched this pass. Needs a real-browser check (the automated preview
  environment may not be representative) and a look at why the canvas
  never resizes off its 300×150 default.

## Verification checklist (run before every deploy)

1. `npx tsc --noEmit` clean; `npm run build` completes past
   "Generating static pages" (if it stalls, bisect heavy root-layout imports).
2. `/` renders instantly, three pills, NO canvas/WebGL context created
   (check DevTools — zero canvas elements on the landing).
3. ENTER WORLD (either pill) → /world: white paper field, rotating 3D
   CO-mark floating centered above the water, circular pod campus, 9
   specimen orbs, frosted-glass nav; clicking a nav item dollies the
   camera and opens a frosted card; no console errors.
4. Fresh tab direct to /world → redirected to /.
5. STANDARD WEB EXPERIENCE → /standard: veil dissolves under cursor,
   press-and-hold activates the board, release fires a light wave; deck
   panels readable on the white sheet; works with WebGL2 disabled.
   (Currently flagged broken in automated testing — verify in a real browser.)
6. Mobile (390px): landing clean, world enters without freeze (SplatField
   absent, water quality starts low per the capability probe).
7. No dead nav links (every header/subnav href resolves to a real route).
8. `prefers-reduced-motion`: sigil static, veil renders single frame.
