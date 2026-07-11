# COHESION SYNERGY v0.6 — Limbic Polish Pass

Build atop v0.5 spatialOS architecture. All v0.5 systems preserved
(persistent 3D underwater world, single-page hash anchors, Act I lateral
drift, Act II vertical campus mirror, GSAP ScrollTrigger camera director,
SOLEA voice, AdminGate, ORBITL routing).

## What changed in v0.6

### 1. Limbic hero
- Stripped home copy to one galvanizing line: *"Built together. Regenerative civic infrastructure for the markets that need it most."*
- Eyebrow now sits ABOVE the H1 (COHESION SYNERGY · WELLNESS + CIVIC COHESION) so the EMERGE TOGETHER frame stays intact.
- Sub-line condensed to a single uppercase tracker: `IMMERSED + EMERGED · EMERGE TOGETHER`.
- 3 CTAs preserved (Start the Conversation / Explore the Ecosystem / Open the Asset Map).

### 2. True 3D chrome CO mark
- `components/three/CoMark3D.tsx` now composites a chroma-keyed `cohesion-chrome-mark.webm` (2.8MB transparent VP9) onto a plane behind the procedural extrusion.
- The video carries the authentic studio reflections from the original render; the procedural mesh provides depth, parallax, and the fracture system.
- Both the base mark and the six fracture pieces share the chrome material spec.

### 3. SparkJS-style light tracing VFX
- New radial light-tracing shader sits behind the CO mark — 36 jittered spokes with per-ray phase, additive blending, soft envelope.
- VFX swells with the mark's breath cycle and intensifies during Act II fracture (`uIntensity` ramps with the `ease` value).

### 4. Breathing/pulsating particle energy orbs
- New `components/three/ParticleOrb.tsx` — WebGL particle cluster (~280 GPU points, golden-ratio shell sampling).
- Per-point seed jitter so the cluster doesn't pulse in lockstep.
- New `components/three/ParticleOrbCard.tsx` — HTML-mountable wrapper with its own isolated `<Canvas>`.
- Tints driven from the Governance Charter advisor roster.

### 5. Embodied advisor cards
- 2-column grid (was 3), gap bumped to 2rem on desktop.
- Each card now uses the WebGL `ParticleOrbCard` (was a CSS gradient).
- Card layout: orb in a 156px column on the left, body on the right with no truncation.
- Domain icon chips added beneath the role line (governance, energy, housing, brain, capital, education, engineering, brand, etc.).
- Padding bumped to 1.75rem, border-radius 18px, deeper drop shadow + animated hover lift.

### 6. Restored sticky retina glass UI (v0.4 vibe)
- `components/ui/ThemeToggleButton.tsx` — fixed top-right, frosted raised glass with chromatic edge, sun/moon SVG, hover lift.
- SOLEA launcher rebuilt: pill-shaped frosted raised glass, embodied energy dot, hover glow.

### 7. Ecosystem b-roll
- `components/spatial/SectionBackdropVideo.tsx` — IntersectionObserver-driven fade-in for ambient video.
- `ecosystem-network.mp4` (696KB, h264) plays softly behind `#markets` (peak 0.28) and `#campus` (peak 0.40) with a radial vignette so it feathers into the underwater scene.

## Files changed

```
synerg-next/
├── app/
│   ├── layout.tsx                              (mount ThemeToggleButton + SectionBackdropVideo)
│   └── page.tsx                                (hero copy + SOLEA launcher restyle)
├── components/
│   ├── spatial/
│   │   ├── EcosystemTeamGrid.tsx               (rewritten — ParticleOrb, icons, 2-col)
│   │   ├── EcosystemTeamGrid.module.css        (new layout)
│   │   └── SectionBackdropVideo.tsx            (NEW)
│   ├── three/
│   │   ├── CoMark3D.tsx                        (chrome video + light tracing)
│   │   ├── ParticleOrb.tsx                     (NEW)
│   │   └── ParticleOrbCard.tsx                 (NEW)
│   └── ui/
│       └── ThemeToggleButton.tsx               (NEW)
└── public/video/
    ├── cohesion-chrome-mark.webm               (NEW — 2.8MB)
    ├── cohesion-chrome-mark-mobile.webm        (NEW — 1.9MB)
    └── ecosystem-network.mp4                   (NEW — 696KB)
```

## Build
`npx next build` → zero TS errors, all 8 routes generated, 13.1 kB initial page bundle.

## Stack (unchanged)
Next.js 14 App Router · TypeScript · Tailwind · Three.js r169 · R3F 8 ·
drei · GSAP/ScrollTrigger · Lenis · LiveKit · Supabase.

## Compliance preserved
- No forbidden site/word references.
- No localStorage/sessionStorage/cookies/indexedDB.
- WebGL2 only, DPR [1, 1.5].
- Phase 0 language throughout. No securities/medical/financial claims.
- "Stablecoin / digital-asset payment infrastructure" for Max Rosen.
