'use client';

import React, { Suspense, useEffect, useImperativeHandle, useMemo, useRef, forwardRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

/**
 * HoloCoMark — the descent loader CO glyph.
 *
 * Loads the COHESION CO mark v1 GLB and overrides its native PBR material
 * with a custom ShaderMaterial that produces a holographic look: fresnel
 * chromatic edge, horizontal scanline modulation, slow vertical sweep,
 * dot-matrix interior, and a violet → cyan dissolve driven by the same
 * descent progress that drives the TurrellAperture behind it.
 *
 * Imperative handle accepts:
 *   setProgress(t)  — 0=violet hologram, 1=dissolved into underwater cyan
 *   setOpacity(a)   — global opacity (fades out as descent completes)
 *   setBoot(b)      — 0=fully booted, 1=heavily glitched (used during boot text cycle)
 *
 * The model is reused across the canvas — drei's useGLTF caches it.
 */

const CO_MARK_URL = '/models/cohesion-co-mark-v1.glb';
useGLTF.preload(CO_MARK_URL);

export interface HoloCoMarkHandle {
  setProgress: (t: number) => void;
  setOpacity: (a: number) => void;
  setBoot: (b: number) => void;
  setWorldPosition: (x: number, y: number, z: number) => void;
  setScale: (s: number) => void;
}

interface Props {
  position?: [number, number, number];
  scale?: number;
}

/** GLB load failure guard — keeps the canvas alive if the file is missing. */
class GLBErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(e: unknown) { if (typeof console !== 'undefined') console.warn('[HoloCoMark] GLB load failed:', e); }
  render() { return this.state.hasError ? null : this.props.children; }
}

export const HoloCoMark = forwardRef<HoloCoMarkHandle, Props>(function HoloCoMark(
  { position = [0, 0.05, -1.4], scale = 1 },
  ref,
) {
  return (
    <GLBErrorBoundary>
      <Suspense fallback={null}>
        <HoloCoMarkInner position={position} scale={scale} fwdRef={ref} />
      </Suspense>
    </GLBErrorBoundary>
  );
});

function HoloCoMarkInner({
  position,
  scale,
  fwdRef,
}: {
  position: [number, number, number];
  scale: number;
  fwdRef: React.ForwardedRef<HoloCoMarkHandle>;
}) {
  const group = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const progress = useRef(0);
  const opacity = useRef(1);
  const boot = useRef(0);

  const gltf = useGLTF(CO_MARK_URL) as unknown as { scene: THREE.Group };

  // Custom holographic shader — replaces the GLB's PBR material entirely.
  const holoMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime:      { value: 0 },
        uProgress:  { value: 0 },
        uOpacity:   { value: 1 },
        uBoot:      { value: 0 },
        uColorA:    { value: new THREE.Color('#C8A4FF') }, // violet
        uColorB:    { value: new THREE.Color('#7E4FFF') }, // electric violet
        uColorC:    { value: new THREE.Color('#FFFFFF') }, // bright core
        uDissolveA: { value: new THREE.Color('#A8D6E8') }, // cyan
        uDissolveB: { value: new THREE.Color('#3FB0CC') }, // teal cyan
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalW;
        varying vec3 vWorldPos;
        varying vec2 vUv;
        varying vec3 vViewDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vUv = uv;
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec3 vNormalW;
        varying vec3 vWorldPos;
        varying vec2 vUv;
        varying vec3 vViewDir;
        uniform float uTime;
        uniform float uProgress;
        uniform float uOpacity;
        uniform float uBoot;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        uniform vec3 uDissolveA;
        uniform vec3 uDissolveB;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        void main() {
          // Fresnel — strongest at glancing angles (rim light)
          float fres = pow(1.0 - max(dot(normalize(vNormalW), normalize(vViewDir)), 0.0), 1.6);

          // Front-facing factor — keeps interior of the mark visible, not just rim
          float facing = max(dot(normalize(vNormalW), normalize(vViewDir)), 0.0);

          // Soft horizontal scanline (very subtle now)
          float scan = 0.5 + 0.5 * sin((vWorldPos.y * 24.0) - uTime * 1.2);
          scan = pow(scan, 2.2);

          // Slow vertical sweep — bright translucent band rolling up
          float sweep = smoothstep(0.0, 0.20, sin(vWorldPos.y * 1.2 - uTime * 0.45) * 0.5 + 0.5);

          // Frosted-glass holographic palette:
          //   Interior: rich violet wash (uColorB), reads as cohesion glyph
          //   Rim:      pure white at glancing angles (clean silhouette)
          vec3 violet = mix(uColorB, uColorA, 0.45 + 0.15 * scan);
          // Rim brightens to pure white — frosted glass edge against the violet
          // aperture field. Boosted contrast so the silhouette stays crisp.
          violet = mix(violet, uColorC, fres * 0.92);
          // Sweep highlight
          violet += sweep * 0.14 * uColorC;

          // Cyan dissolve target
          vec3 cyan = mix(uDissolveB, uDissolveA, 0.45 + 0.3 * scan);
          cyan = mix(cyan, uColorC, fres * 0.6);

          vec3 col = mix(violet, cyan, uProgress);

          // Boot glitch — horizontal tearing rows when uBoot > 0
          float tearRow = step(0.88, hash(vec2(floor(vWorldPos.y * 22.0), floor(uTime * 6.0))));
          col.r += tearRow * uBoot * 0.45;
          col.b += tearRow * uBoot * 0.25;
          col *= 1.0 - 0.20 * uBoot * step(0.7, hash(vec2(uTime * 9.3, vWorldPos.x * 2.2)));

          // Alpha: frosted-glass translucency. Interior ~0.42 (legible on the
          // violet aperture wash), rim spikes to ~0.98 (sharp silhouette).
          // Boosted from initial pass so the CO mark reads clearly against
          // the bright violet aperture core.
          float a = (0.42 + 0.55 * fres + 0.06 * scan) * uOpacity;
          // Dim alpha as we dissolve so the underwater scene takes over
          a *= mix(1.0, 0.55, uProgress);

          gl_FragColor = vec4(col, a);
        }
      `,
    });
  }, []);

  // Apply the holo material to every mesh in the GLB scene, clone so we
  // don't mutate the cached one.
  const sceneClone = useMemo(() => {
    const c = gltf.scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.material = holoMaterial;
        m.castShadow = false;
        m.receiveShadow = false;
      }
    });
    return c;
  }, [gltf.scene, holoMaterial]);

  // Normalize the model to roughly unit-radius around its centroid so the
  // scale prop behaves predictably regardless of GLB authoring units.
  const fitTransform = useMemo(() => {
    const box = new THREE.Box3().setFromObject(sceneClone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    return { offset: center.clone().multiplyScalar(-1), unitScale: 1.05 / maxDim };
  }, [sceneClone]);

  useImperativeHandle(fwdRef, () => ({
    setProgress:      (t) => { progress.current = THREE.MathUtils.clamp(t, 0, 1); },
    setOpacity:       (a) => { opacity.current  = THREE.MathUtils.clamp(a, 0, 1); },
    setBoot:          (b) => { boot.current     = THREE.MathUtils.clamp(b, 0, 1); },
    setWorldPosition: (x, y, z) => { if (group.current) group.current.position.set(x, y, z); },
    setScale:         (s) => { if (group.current) group.current.scale.setScalar(s); },
  }), []);

  useFrame((_, dt) => {
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    u.uTime.value += dt;
    u.uProgress.value = THREE.MathUtils.lerp(u.uProgress.value as number, progress.current, 0.08);
    u.uOpacity.value  = THREE.MathUtils.lerp(u.uOpacity.value  as number, opacity.current,  0.10);
    u.uBoot.value     = THREE.MathUtils.lerp(u.uBoot.value     as number, boot.current,     0.20);
    // Gentle idle rotation
    if (group.current) {
      group.current.rotation.y += dt * 0.18;
    }
  });

  // Wire shader to the imperative handle by exposing matRef
  useEffect(() => {
    sceneClone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        matRef.current = m.material as THREE.ShaderMaterial;
      }
    });
  }, [sceneClone]);

  return (
    <group ref={group} position={position} scale={scale}>
      <group position={fitTransform.offset} scale={fitTransform.unitScale}>
        <primitive object={sceneClone} />
      </group>
    </group>
  );
}
