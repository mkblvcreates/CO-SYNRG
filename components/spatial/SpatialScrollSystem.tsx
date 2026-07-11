'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import {
  SECTIONS,
  type Vec3,
  PREVIEW_CRACK_START_INDEX,
  PREVIEW_CRACK_END_INDEX,
  FULL_CLIMAX_INDEX,
} from '@/lib/sections';
import type { UnderwaterSceneHandle } from '@/components/three/UnderwaterScene';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * SpatialScrollSystem — the GSAP ScrollTrigger camera director.
 *
 * Reads the document's scroll progress and maps it to the 18 section
 * waypoints in lib/sections.ts. Each section has a camera position +
 * lookAt target; the scene's imperative handle interpolates between them.
 *
 * Two-stage climax (v0.8):
 *   - Preview crack: when scroll is inside the segment between sections
 *     PREVIEW_CRACK_START_INDEX (3, CO-LABS) and PREVIEW_CRACK_END_INDEX (4,
 *     SYNERGY LIVING), fracture progress ramps to ~0.30 then back to 0 —
 *     a brief glimpse of the breakthrough that then re-seals. The campus
 *     also peeks in to ~0.18 reveal and recedes.
 *   - Full climax: when scroll is inside the segment ending at
 *     FULL_CLIMAX_INDEX (12, MICRO-CAMPUS), full fracture, full campus
 *     reveal, env darken, and CO-mark lift execute and HOLD as the user
 *     scrolls past into the resolution sections (the campus stays risen
 *     and crowned for Act III).
 *
 * Mobile: simpler vertical scroll-down (no lateral arc). Detected via
 * window.matchMedia('(max-width: 768px)').
 */

interface Props {
  sceneRef: React.RefObject<UnderwaterSceneHandle | null>;
}

export function SpatialScrollSystem({ sceneRef }: Props) {
  const stRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    // ScrollTrigger pinned to the whole document. Progress 0..1 across full scroll.
    const handle = sceneRef.current;
    if (!handle) return;

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress; // 0..1
        applyCameraAtProgress(p, isMobile, handle);
      },
    });
    stRef.current = st;

    // Prime camera position at first paint
    applyCameraAtProgress(0, isMobile, handle);

    return () => {
      st.kill();
      stRef.current = null;
    };
  }, [sceneRef]);

  return null;
}

/**
 * Map global scroll progress (0..1) to camera + two-stage climax controls.
 */
function applyCameraAtProgress(p: number, isMobile: boolean, h: UnderwaterSceneHandle) {
  const N = SECTIONS.length;
  // Each section occupies a slice of progress
  const segLen = 1 / (N - 1);
  const idx = Math.min(N - 2, Math.floor(p / segLen));
  const local = (p - idx * segLen) / segLen; // 0..1 within current segment

  const from = SECTIONS[idx];
  const to = SECTIONS[idx + 1];

  // Smoothstep within segment for soft handoff
  const t = smoothstep(local);

  let camPos: Vec3;
  let camTarget: Vec3;

  if (isMobile) {
    // Mobile: simpler near-axial camera that drops Y as you scroll, slight Z drift
    const y = lerp(0.6, -0.2, p);
    const z = lerp(5.0, 3.6, p);
    camPos = [0, y, z];
    camTarget = [0, -0.4 + p * 0.2, -1.3];
  } else {
    camPos = lerpVec3(from.camera.position, to.camera.position, t);
    camTarget = lerpVec3(from.camera.target, to.camera.target, t);
  }

  h.setCamera(camPos, camTarget);

  // --------------------------------------------------------------
  // Two-stage climax controls.
  //
  // Locate the array indices of the preview-crack span and the full
  // climax section by their .index field. (idx variables here are
  // 0-based array indices into SECTIONS.)
  // --------------------------------------------------------------
  const previewStartArr = SECTIONS.findIndex((s) => s.index === PREVIEW_CRACK_START_INDEX);
  const previewEndArr   = SECTIONS.findIndex((s) => s.index === PREVIEW_CRACK_END_INDEX);
  const climaxArr       = SECTIONS.findIndex((s) => s.index === FULL_CLIMAX_INDEX);

  // Global progress at key landmarks
  const previewStartP = previewStartArr * segLen;
  const previewEndP   = previewEndArr * segLen;
  const climaxStartP  = (climaxArr - 1) * segLen; // approach into climax
  const climaxLandedP = climaxArr * segLen;       // fully landed on climax section
  const climaxResolveP = Math.min(1, (climaxArr + 1) * segLen); // start of resolution

  // ---- Stage 1: preview crack between sections 3 and 4 ----
  // Rise to ~0.30 around the middle of the span, then fall back to 0.
  // Triangular ramp using a bell curve.
  let previewFracture = 0;
  let previewReveal = 0;
  let previewDarken = 0;
  if (p >= previewStartP && p <= previewEndP) {
    const spanLen = previewEndP - previewStartP;
    const u = spanLen > 0 ? (p - previewStartP) / spanLen : 0; // 0..1
    // Bell: smoothstep up then smoothstep down
    const bell = u < 0.5
      ? smoothstep(u / 0.5)
      : smoothstep((1 - u) / 0.5);
    previewFracture = bell * 0.30;          // gentle crack — not the full break
    previewReveal   = bell * 0.18;          // microcampus peeks ~18% then recedes
    previewDarken   = bell * 0.12;          // env breathes darker for the beat
  }

  // ---- Stage 2: full climax at section 12, holds through resolution ----
  // climaxStartP → climaxLandedP is the approach (fracture + reveal ramp)
  // climaxLandedP onward HOLDS at 1 so Act III reads with crowned campus.
  let fullFracture = 0;
  let fullReveal = 0;
  let fullDarken = 0;
  let fullLift = 0;
  if (p >= climaxStartP) {
    // approachT: 0 at climaxStartP, 1 at climaxLandedP
    const approachLen = climaxLandedP - climaxStartP;
    const approachT = approachLen > 0
      ? clamp01((p - climaxStartP) / approachLen)
      : 1;
    // After landing, ramp slightly more then HOLD
    const holdT = p > climaxLandedP
      ? clamp01((p - climaxLandedP) / Math.max(0.0001, climaxResolveP - climaxLandedP))
      : 0;
    // Compose: approach 0→0.8, then hold 0.8→1.0 across landed→resolve gap
    const k = Math.min(1, 0.8 * approachT + 0.2 * holdT);
    fullFracture = clamp01(remap(k, 0.05, 0.70));
    fullReveal   = clamp01(remap(k, 0.15, 0.85));
    fullDarken   = clamp01(remap(k, 0.00, 0.55));
    fullLift     = clamp01(remap(k, 0.50, 1.00)) * 1.8;
  }

  // Resolve final values: take the MAX of preview vs full so a small early
  // preview cannot interfere once the full climax is engaged, and once the
  // full climax is engaged, it stays.
  const fracture = Math.max(previewFracture, fullFracture);
  const reveal   = Math.max(previewReveal,   fullReveal);
  const darken   = Math.max(previewDarken,   fullDarken);
  const lift     = fullLift; // only the full climax lifts the crown

  h.setFractureProgress(fracture);
  h.setCampusReveal(reveal);
  h.setEnvDarken(darken);
  h.setCoMarkLift(lift);
}

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
function smoothstep(x: number) {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
}
function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }
function remap(x: number, a: number, b: number) {
  if (b - a <= 0) return 0;
  return (x - a) / (b - a);
}
