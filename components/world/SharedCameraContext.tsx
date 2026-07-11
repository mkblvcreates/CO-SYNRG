'use client';

/**
 * SharedCameraContext — single source of truth for camera state across the
 * two canvases (atmosphere + content). The CameraDirector writes camera
 * position + look-at every frame on the content canvas; the atmosphere canvas
 * subscribes via this context and mirrors that state.
 *
 * Why module-scoped refs? React state for 60fps camera writes would thrash.
 * Refs read-write in the animation loop, no re-renders.
 */

import { createContext, useContext, useRef, ReactNode, MutableRefObject } from 'react';
import * as THREE from 'three';

interface SharedCameraValue {
  positionRef: MutableRefObject<THREE.Vector3>;
  targetRef: MutableRefObject<THREE.Vector3>;
  fovRef: MutableRefObject<number>;
}

const SharedCameraContext = createContext<SharedCameraValue | null>(null);

export function useSharedCamera() {
  const v = useContext(SharedCameraContext);
  if (!v) throw new Error('useSharedCamera must be inside SharedCameraProvider');
  return v;
}

export function SharedCameraProvider({ children }: { children: ReactNode }) {
  const positionRef = useRef(new THREE.Vector3(0, 0.6, 7.2));
  const targetRef = useRef(new THREE.Vector3(0, 0, 0));
  const fovRef = useRef(34);

  return (
    <SharedCameraContext.Provider value={{ positionRef, targetRef, fovRef }}>
      {children}
    </SharedCameraContext.Provider>
  );
}
