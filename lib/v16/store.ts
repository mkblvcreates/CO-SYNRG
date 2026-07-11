/**
 * COHESION SYNERGY v0.16 — World Store (Zustand)
 *
 * Single source of truth for spatial phase, active card, quality mode,
 * scroll-clock progress, and audio state. Plumbed for a future TSL water
 * upgrade lane but ships WebGL2-only.
 */
import { create } from 'zustand';

export type Phase =
  | 'boot'
  | 'loading'
  | 'audio_choice'
  | 'intro'
  | 'exploration'
  | 'focused_card'
  | 'cta'
  | 'fallback';

export type Quality = 'low' | 'medium' | 'high';
export type WaterQuality = 'flat' | 'sim_128' | 'sim_256' | 'sim_512_tsl';

export interface SceneAnchor {
  id: string;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export interface WorldState {
  phase: Phase;
  activeZone: string | null;
  activeCard: string | null;
  progress: number;            // master 0..1 scroll clock
  qualityMode: Quality;
  waterQuality: WaterQuality;
  hasAudio: boolean;
  isTransitioning: boolean;
  selectedWorldPage: string | null;
  loadProgress: number;        // 0..1 asset preload progress
  enteredWorld: boolean;
  // actions
  setPhase: (p: Phase) => void;
  setActiveCard: (id: string | null) => void;
  setActiveZone: (id: string | null) => void;
  setProgress: (n: number) => void;
  setQuality: (q: Quality) => void;
  setWaterQuality: (w: WaterQuality) => void;
  setHasAudio: (b: boolean) => void;
  setTransitioning: (b: boolean) => void;
  setSelectedWorldPage: (id: string | null) => void;
  setLoadProgress: (n: number) => void;
  enterWorld: () => void;
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

export const useWorld = create<WorldState>((set) => ({
  phase: 'boot',
  activeZone: null,
  activeCard: null,
  progress: 0,
  qualityMode: 'medium',
  waterQuality: 'sim_256',
  hasAudio: false,
  isTransitioning: false,
  selectedWorldPage: null,
  loadProgress: 0,
  enteredWorld: false,
  setPhase: (p) => set({ phase: p }),
  setActiveCard: (id) =>
    set((s) => ({
      activeCard: id,
      phase: id ? 'focused_card' : s.phase === 'focused_card' ? 'exploration' : s.phase,
    })),
  setActiveZone: (id) => set({ activeZone: id }),
  setProgress: (n) => set({ progress: clamp01(n) }),
  setQuality: (q) =>
    set({
      qualityMode: q,
      waterQuality: q === 'low' ? 'flat' : q === 'medium' ? 'sim_128' : 'sim_256',
    }),
  setWaterQuality: (w) => set({ waterQuality: w }),
  setHasAudio: (b) => set({ hasAudio: b }),
  setTransitioning: (b) => set({ isTransitioning: b }),
  setSelectedWorldPage: (id) => set({ selectedWorldPage: id }),
  setLoadProgress: (n) => set({ loadProgress: clamp01(n) }),
  enterWorld: () => set({ enteredWorld: true, phase: 'intro' }),
}));
