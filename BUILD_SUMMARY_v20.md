# COHESION SYNERGY v0.20 — Drift World Reboot

**Date:** 2026-07-10
**Base:** synerg-next v19c
**Status:** Entry gate first · One continuous drift world wired · Living Veil standard read · Half-orb header mark retired

---

## What v0.20 fixes (the three reported issues)

### 1. Freeze/crash on 3D world entry — fixed by architecture
- The R3F canvas NO LONGER mounts behind an overlay. Nothing 3D loads until a
  pill is pressed on the entry page.
- Direct hits to `/world` bounce to `/` first (module-state gate) — the heavy
  scene can never be the first thing a phone tries to render.
- The world canvas is the lean `components/world/` drift stack (DPR [1, 1.5],
  no WaterSystem sim ping-pong on mount, no GLB hero), not the v17
  `WorldCanvasV17` (WaterSystem sim_256 + PodCampus + GLB HeroCoMark +
  PhotonOrbs + SplatField all at once — that was the freeze).
- Spark 2.0 splat haze is desktop-only (fine pointer + ≥1024px + no
  reduced-motion) and lazy-loaded, so the Spark runtime never ships to mobile.

### 2. Landing page first — fixed
- `/` IS the entry gate now. Rotating CO sigil, boot-phrase cycle, and exactly
  three pills:
  - `ENTER WORLD · SOUND ON`
  - `ENTER WORLD · SOUND OFF`
  - `STANDARD WEB EXPERIENCE` (centered underneath)
- WebGL2 probe on mount. Unsupported devices see the standard pill as the
  primary blue action with a plain-language note. No dead ends.

### 3. Half-orb header hero — retired site-wide
- `HoloCoMark3D` removed from the root layout. The header slot now carries the
  2D `co-mark.svg` on every route. No R3F canvas mounts in chrome anywhere.
- The old flat home (white deck with the orb-adjacent hero) moved to
  `/standard` and its hero is now the **Living Veil specimen field**.

---

## Route map (v0.20)

```
/            EntryGate — landing, always first. No 3D.
/world       One continuous drift world (6 anchors). Gate-protected.
/standard    Standard Web Experience — Living Veil hero + deck panels sheet.
             WebGL1-capable; the true low-power fallback.
/whitepaper, /partnership, /investor-portal, /community-asset-map,
/ecosystem/*, ...   — flat diligence routes unchanged.
```

## The drift world (per approved architecture tree)

```
<WorldCanvas>              single persistent R3F canvas, fixed viewport
  <WorldStage>             fog, ocean surface, caustics, god rays
    <Anchor1Arrival />     SOLEA core + satellite halo
    <Anchor2Spine />       operating spine corridor
    <Anchor3OneCohesion /> pillar chamber
    <Anchor4Hub />         pilot building rises
    <Anchor5Campus />      federation of 8 pavilions + luminous globe
    <Anchor6OnRamps />     NEW — 3 portal gates (CTA spatial presence)
    <SoleaCompanionOrb />  NEW — photon companion joins from Anchor 2
    <VolumetricSplatHaze/> Spark 2.0 gaussian splats (desktop only)
  </WorldStage>
  <CameraDirector />       cubic-eased waypoint lerp + kinesis breathing
</WorldCanvas>
<ScrollSpine>              6 × 140vh bands → window.__driftProgress
  <AnchorOverlay … × 6>    HTML copy floats above canvas; CTAs on anchor 6
</ScrollSpine>
<HeaderNavV17 context="world" />
```

## Living Veil (v5 port — `components/veil/LivingVeilCanvas.tsx`)

Full WebGL fragment-shader port of the Kansas Living Veil reference:
- `#B3B2DA` veil dissolving around a soft specimen aperture (no rim, no lens)
- registration board beneath: `#1E1E1E` substrate, `13px` node pitch, slow
  flow-field shimmer, ~7% nodes pulsing `#0333FF` telemetry
- spring-physics lens (K130/C14), velocity stretch, press activation front,
  release light-waves, touch long-press support, `prefers-reduced-motion`
  renders a single static frame
- WebGL1 — this is the standard route's hero, it must run where WebGL2 can't

## Other fixes carried in

- `vercel.json`: functions block removed (routes live in `_api_disabled/`);
  static-export config only. No more half-static/half-serverless mismatch.
- Dead nav links remapped: `/architecture` → `/whitepaper`,
  `/ecosystem/cohesion-bridge|framework-spine` → live ecosystem routes,
  bare `/ecosystem` → `/ecosystem/synergy-hubs` (no /ecosystem index exists).
- `HeaderNavV17` logo path fixed (`./logo/…` → `/logo/…` — was 404 under
  `/world/`).
- ChromeGate now suppresses legacy chrome on `/`, `/world`, AND `/standard`.

## Hard rules — carried

- No localStorage / sessionStorage / cookies / indexedDB. Module + Zustand
  state only.
- Reference sites remain unspoken — zero names in code, comments, or UI.
- Forbidden vocabulary absent from copy.
- WebGL2 primary for `/world`; WebGPU never required.

## Build & deploy

```bash
cd synerg-next
npm install
npm run build        # static export → out/
npx vercel deploy --prod
```

Manual test path:
1. `/` — entry gate renders instantly, three pills, no canvas mounted.
2. `ENTER WORLD · SOUND OFF` → `/world` — drift canvas fades in, scroll
   drifts camera through all 6 anchors, CTA pills on the last band.
3. `/world` direct-load in a fresh tab → bounces to `/` (landing first).
4. `STANDARD WEB EXPERIENCE` → `/standard` — veil dissolves under cursor,
   press-and-hold lights the board, deck panels read on the white sheet.
5. Header on inner routes shows the 2D mark — no half-orbs anywhere.
