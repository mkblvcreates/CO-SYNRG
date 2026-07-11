// Anchor waypoints — camera positions/targets for each scroll section.
// Per WORLD_ENGINE_SPEC_v13.md: cinematic narrow FOV, continuous spline,
// target leads camera through space. No hard cuts.

import * as THREE from 'three';

export type Anchor = {
  id: string;
  /** Camera world position at full focus on this anchor */
  pos: THREE.Vector3;
  /** Where the camera is looking */
  look: THREE.Vector3;
  /** Field of view for this anchor (mm-feel control) */
  fov: number;
};

export const ANCHORS: Anchor[] = [
  // 0 — ARRIVAL: SOLEA + 9 satellite halo, cinematic narrow lens
  {
    id: 'arrival',
    pos: new THREE.Vector3(0, 0.6, 7.2),
    look: new THREE.Vector3(0, 0.25, 0),
    fov: 34,
  },
  // 1 — OPERATING SPINE: dolly forward through corridor
  {
    id: 'spine',
    pos: new THREE.Vector3(0, 0.2, -18),
    look: new THREE.Vector3(0, 0.0, -38),
    fov: 36,
  },
  // 2 — ONE COHESION: open out into wider chamber of pillars
  {
    id: 'one-cohesion',
    pos: new THREE.Vector3(0, 1.0, -48),
    look: new THREE.Vector3(0, 0.4, -56),
    fov: 40,
  },
  // 3 — HUB: tilted view of pilot building rise
  {
    id: 'hub',
    pos: new THREE.Vector3(3.5, -1.0, -78),
    look: new THREE.Vector3(0, 1.6, -86),
    fov: 38,
  },
  // 4 — CAMPUS: high-orbit reveal of pod federation
  {
    id: 'campus',
    pos: new THREE.Vector3(10, 8, -100),
    look: new THREE.Vector3(0, 0, -112),
    fov: 44,
  },
  // 5 — ON-RAMPS: settle low and forward, CTA cards float on top
  {
    id: 'on-ramps',
    pos: new THREE.Vector3(0, 1.0, -128),
    look: new THREE.Vector3(0, 0.6, -136),
    fov: 40,
  },
];
