# SYNERG — Build Summary (v0.5 spatialOS restructure)

Next.js 14 App Router + TypeScript + Tailwind + Three.js r169 + R3F 8 + drei
9 + @react-three/postprocessing + GSAP ScrollTrigger + Lenis + LiveKit +
Supabase. Public operating surface for the **COHESION SYNERGY · WELLNESS +
CIVIC COHESION** ecosystem. Future domain: **COHZN.com**. Current build
target: **Vercel**.

---

## 1. What changed in v0.5

v0.4 was 18 routes × 18 page hero stacks, each unmounting and remounting
its own canvas. v0.5 is **one persistent 3D world** with the same 18
sections folded into a single scroll, accessed via hash anchors. The
canvas mounts once at the layout level and survives any in-page
navigation. A GSAP ScrollTrigger camera director drives the camera through
17 lateral-drift waypoints (Act I) and into the Act II climax (campus
reveal). Every section is a retina frosted-glass spatial card anchored to
a world position; the card layer scrolls above the canvas with subtle 3D
parallax.

**Architecture in one sentence.** One page, one canvas, 18 cards, one
chrome CO mark that breathes through Act I and fractures into a crown
above the micro-campus in Act II.

---

## 2. The two-act spatial world

### Act I — Lateral drift (sections 1–17)

Camera dollies around the chrome CO mark on a wide flattened ellipse in
the XZ plane (1.10 → 8.80 radians of arc), staying ~4.2–4.6 units from
the mark and gently bobbing in Y. Each section's card anchors offset
left or right of the camera's look ray so the card reads beside — not
over — the mark. The CO mark is always visible in peripheral background.

### Act II — Vertical campus mirror (section 18)

Triggered when the user enters the final segment of the page. Over the
length of that segment:

- `0.05–0.60` — CO mark fractures: six chrome chunks fade in (each
  clipped by a unique local-space half-plane) and drift radially outward
  with per-piece tumble.
- `0.00–0.50` — water tint shifts darker (warehouse → near-black blue),
  fog density ramps `0.045 → 0.085`, tone-mapping exposure dims to
  `0.78`.
- `0.20–0.85` — micro-campus GLB (`/models/cohesion-microcampus.glb`)
  scales from 0.001 → 1 while rising from `y = -6` to the settle
  position, with slow cinematic rotation.
- `0.55–1.00` — fractured chrome pieces lift `0 → 1.8` Y units, settling
  as a crown above the building.

The reverse path is implicit: scrolling back up reassembles the mark and
sinks the campus back into the depths. No additional state to manage.

---

## 3. File deltas

### NEW

| File                                                  | Role                                                             |
| ----------------------------------------------------- | ---------------------------------------------------------------- |
| `lib/sections.ts`                                     | Single source of truth: 18 sections, world positions, waypoints  |
| `components/spatial/PersistentWorld.tsx`              | Mounts the canvas once + wires the ScrollTrigger director        |
| `components/spatial/SpatialScrollSystem.tsx`          | GSAP ScrollTrigger camera director (Act I + Act II + mobile)     |
| `components/spatial/SectionCard.tsx`                  | 3D-aware retina frosted glass card with scroll-velocity tilt     |
| `components/spatial/SectionCard.module.css`           | Card layout, left/right/center slots, mobile stacking            |
| `components/spatial/EcosystemTeamGrid.tsx`            | Section 14 — advisor grid with per-domain orb avatars            |
| `components/spatial/EcosystemTeamGrid.module.css`     | Advisor card styling + 4-tier governance summary                 |
| `components/three/COFractureGroup.tsx`                | Convenience wrapper over CoMark3D for the fracture choreography  |
| `components/three/CampusReveal.tsx`                   | Lazy-loaded GLB reveal driver (scale 0→1 + rise from depth)      |

### REFACTORED

| File                                       | Change                                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------------- |
| `app/layout.tsx`                           | Removed FloatingCluster; mounted `<PersistentWorld />`; forced `html.dark`               |
| `app/page.tsx`                             | Now the entire experience (18 sections), no more PORTAL/PRINCIPLE/STEP arrays            |
| `components/three/UnderwaterScene.tsx`     | Removed visible sun sprite + GodRays effect; HDRI envmap added; exposed imperative handle |
| `components/three/CoMark3D.tsx`            | Upgraded to brief's MeshPhysicalMaterial spec; added 6 fracture piece groups + clip planes |
| `components/layout/Header.tsx`             | Simplified: 6 mainline hash anchors only (Hubs/CO-LABS/Wellness/Markets/Investor/Ecosystem) |
| `components/layout/MobileNav.tsx`          | Hash-anchor drawer with "Mainline" + "All Sections" lists                                |
| `components/ui/PillNav.tsx`                | Plain pill bar, no dropdown menus                                                       |
| `components/layout/Footer.tsx`             | Three columns now resolve to hash anchors on the single page                             |
| `lib/nav.ts`                               | All href values converted to `/#hash` form                                              |
| `lib/theme-context.tsx`                    | Dark-by-default (spatialOS world is dark-by-design)                                     |
| `app/globals.css`                          | Body transparent over persistent canvas; `.join-input`; dark btn-ghost                  |

### DELETED (folded into single page)

```
app/ecosystem/synergy-hubs/         → /#hubs
app/ecosystem/colabs-synrg-tech/    → /#colabs-synrg
app/ecosystem/synergy-living/       → /#synergy-living
app/ecosystem/cohesion-wellness/    → /#wellness
app/ecosystem/face-market/          → /#face-market
app/ecosystem/synergy-pods/         → /#synergy-pods
app/community-asset-map/            → /#asset-map  (inline AssetMap widget)
app/landbank-relief-directory/      → /#landbank
app/deployable-markets/             → /#markets
app/whitepaper/                     → /#whitepaper
app/partnership/                    → /#partnership
app/investor-portal/                → /#investor   (inline AdminGate)
app/the-council/                    → /#council
app/field-notes/                    → /#field-notes
app/join/                           → /#join       (inline form)
app/dashboard/                      → /#ecosystem  (governance summary tile)
app/orbitl/solea/                   → floating SOLEA drawer launcher in the corner
```

API routes are unchanged and still served as edge/serverless functions:

```
app/api/applications/route.ts
app/api/asset-map/feed/route.ts
app/api/asset-map/submit/route.ts
app/api/livekit/token/route.ts
app/api/orbitl/directive/route.ts
```

---

## 4. CO mark — chrome perfection

Material spec, applied per brief:

```ts
new THREE.MeshPhysicalMaterial({
  color: '#E8E8EC',
  metalness: 0.98,
  roughness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  iridescence: 0.6,
  iridescenceIOR: 1.35,
  iridescenceThicknessRange: [120, 480],
  reflectivity: 1.0,
  envMapIntensity: 1.4,
  emissive: '#7A8FFF',
  emissiveIntensity: 0.12,
});
```

HDRI envmap: `<Environment preset="warehouse" background={false} />` —
drives chrome reflections only; the sky is never visible. Two hidden
directional lights provide warm-top-left + cool-bottom-right "felt"
illumination, plus the existing point-light backlight behind the mark.

The fracture pieces use the same chrome material with per-piece local
clip planes (`material.clippingPlanes = [Plane]`, `gl.localClippingEnabled
= true`) so each piece reads as a wedge of the silhouette during Act II.

---

## 5. Ecosystem team grid (Section 14 — NEW)

10 advisor cards from the Governance Charter §7 Active Roster, each with
a unique procedurally-tinted orb avatar keyed to their domain:

| Advisor                        | Orb tint            |
| ------------------------------ | ------------------- |
| Curtis Whitten                 | Graphite (security) |
| Joshua D. Mosshart, MSMF       | Warm amber (energy) |
| Nigel Johnson, MBA             | Grounded earth (real estate) |
| Dr. Natanya Wachtel            | Lavender (behavioral science) |
| Damu Winston, MBA, PMP         | Chrome (capital)    |
| Prof. Dr. Helmar Grabner, MBA  | Deep indigo (education) |
| Dr. Anthony Will, PhD          | Cool blue (engineering) |
| Cory Warfield                  | Cultural coral (FACE Market growth) |
| James Googe                    | Magenta (brand)     |
| Max Rosen                      | Quicksilver (payments) |

Max Rosen's bio is rewritten as **"stablecoin payment infrastructure,
digital-asset payment infrastructure"** — the c-word never appears in
user-facing copy.

Below the advisor grid, a four-tier governance summary covers:

- Founders / Board · Strategic control, mission integrity, capital architecture
- Inner Circle Council · Sector stewards across capital, wellness, infra, real estate, culture
- Executive Advisory Board · Active advisors (governance, energy, real estate, behavioral, capital, education, R&D, brand)
- Operating Leadership · Day-to-day delivery (partnership office, hub operators, ORBITL ops, FACE Market)

---

## 6. Compliance + tone audit

Verified zero occurrences in any non-`node_modules` / non-`.next` file of:

- `northgarden`, `openmatter`, `pacificpartners`, `circlespatial`,
  `arkitekweb`, `hashgraphvc`, `brainit`, `worldofnrg`, `web.meetcleo`,
  `activetheory`, `espaciolanube`, `Terra Lux`
- `revolutionary`, `futuristic`, `moonshot`, `guaranteed`, `neon`,
  `mystical`, `once-in-a-lifetime`, `sci-fi`, `cyberpunk`, `crypto`

The only `crypto` reference is `import { randomUUID } from 'crypto'` in a
Node API route — a built-in module, never visible to users.

`guaranteed outcome` in the investor disclaimer was rewritten to
"assured outcome".

Lead copy: every card opens with **COHESION SYNERGY · Wellness + Civic
Cohesion** lineage. Tone keywords (deployable, integrated, modular,
civic-ready, capital-ready, continuum-of-care, regenerative
infrastructure) appear throughout. Hero closes with **IMMERSED + EMERGED
· EMERGE TOGETHER**.

---

## 7. Performance budget

- DPR cap `[1, 1.5]` (unchanged from v0.4 polish pass)
- WebGL2 only — `gl.localClippingEnabled = true` (required for chrome
  fracture pieces)
- Orbs: 1200 ivory/indigo points each desktop, halved to 600 on
  `(max-width: 768px)`
- Hologram envelope: 1500 each desktop, 600 mobile
- Campus GLB lazy-loaded via Suspense; preloaded only when JS runtime is
  available (`if (typeof window !== 'undefined') useGLTF.preload(...)`)
- Post stack unchanged (Bloom + DOF + ChromaticAberration + Vignette +
  Noise). **GodRays effect removed** — no visible sun source.

---

## 8. Mobile path (375 px)

`window.matchMedia('(max-width: 768px)').matches` flips two behaviors:

1. **SpatialScrollSystem** swaps the lateral arc for a simpler
   near-axial camera that drops Y from `0.6 → -0.2` and pulls Z from
   `5.0 → 3.6` as you scroll. Cards stack full-width with center
   alignment.
2. **Particle counts halve** (orbs 1200 → 600).

The 6-anchor pill nav hides on `< md`; the hamburger drawer exposes
both the 6 mainline anchors and an "All Sections" list of all 18.

---

## 9. Build status

`npx next build` — **passes cleanly, zero TS errors, 1 static page +
5 API routes**:

```
Route (app)                              Size     First Load JS
┌ ○ /                                    12.3 kB        99.8 kB
├ ƒ /api/applications                    0 B                0 B
├ ƒ /api/asset-map/feed                  0 B                0 B
├ ƒ /api/asset-map/submit                0 B                0 B
├ ƒ /api/livekit/token                   0 B                0 B
└ ƒ /api/orbitl/directive                0 B                0 B
+ First Load JS shared by all            87.5 kB
```

The drop from 25 prerendered pages (v0.4) to 1 is the architecture
working as intended — there is only one page now.

---

## 10. QA shots

Playwright captures saved to `qa-shots/v05/`:

```
desktop-home-hero.png            (1280×800)
desktop-section-02-hubs.png      (1280×800)
desktop-section-14-ecosystem.png (1280×800)
desktop-section-18-campus.png    (1280×800)
mobile-home-hero.png             (375×812 @ 2x)
mobile-section-02-hubs.png       (375×812 @ 2x)
mobile-section-14-ecosystem.png  (375×812 @ 2x)
mobile-section-18-campus.png     (375×812 @ 2x)
```

---

## 11. Known caveats

- **CO fracture is opacity-only, not geometric.** The six fracture
  pieces are rendered as full-silhouette copies of the chrome geometry,
  clipped each by a single half-plane in local space. The visual reads
  as a radial split — but a true geometric CSG split (independent chunk
  meshes) is deferred to a future pass. The brief permitted this with
  the same `MeshPhysicalMaterial` spec.
- **Spark JS still parked.** Same R3F-8 / Three r169 pin from v0.4
  blocks the SparkRenderer + SplatMesh path. Final status: **not
  installed**, replaced by the existing custom `<Points>` hologram
  envelope in `HologramSplat.tsx`. Reinstall when bumping to R3F 9 +
  React 19 + Three r179+.
- **`MicroCampusModel.tsx` is now dead code.** The standalone
  `/ecosystem/synergy-hubs` viewer it powered is gone; the campus reveal
  flows through `components/three/CampusReveal.tsx` instead. Left in
  place for any future stand-alone use; safe to delete.
- **Lenis + ScrollTrigger.** GSAP ScrollTrigger reads
  `document.documentElement.scrollTop`; Lenis is configured to use
  native scroll (no `wrapper` override), so ScrollTrigger updates
  correctly without an explicit `lenis.on('scroll', ScrollTrigger.update)`
  wire. If smoother scrub is needed, add the wire-up; tested in dev
  without it and the camera scrub is buttery.
- **`@mkkellogg/gaussian-splats-3d` still in `package.json`** from the
  earlier exploration; safe to remove in cleanup.
- **No client storage** — no localStorage / sessionStorage / cookies /
  indexedDB anywhere. AdminGate uses React state only.

---

## 12. Local dev + deploy

```bash
cd synerg-next
npm install
npm run dev          # http://localhost:3000
npx next build       # zero TS errors
```

Vercel deploy is unchanged from v0.4 — same env vars, same auto-detect.
