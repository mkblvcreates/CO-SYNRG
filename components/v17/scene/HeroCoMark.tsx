/**
 * COHESION SYNERGY v0.17 — Hero CO-Mark
 *
 * Loads the uploaded GLB at /v17/glbs/COLogo3d00004.glb, places it at
 * scene origin, slow rotation, MeshPhysicalMaterial overlay so the mark
 * catches the same caustic + sun discipline as the rest of the scene.
 *
 * Falls back to a procedural tonsured ring if the GLB fails to load —
 * the scene must never render with a missing centerpiece.
 */
'use client';
import { Component, ReactNode, useEffect, useMemo, useRef, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

type PointerUniforms = {
  uPointer: { value: THREE.Vector2 };
  uPointerActive: { value: number };
  uRes: { value: THREE.Vector2 };
};

/** Injects a screen-space, pointer-driven rim glow into a MeshPhysicalMaterial
 * via onBeforeCompile — the mark visibly brightens toward the cursor,
 * carrying the veil's cursor-tracking language into the 3D scene, without
 * giving up the material's existing PBR/env-map lighting. */
function addPointerGlow(mat: THREE.MeshPhysicalMaterial, out: { current: PointerUniforms | null }) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPointer = { value: new THREE.Vector2(0.5, 0.5) };
    shader.uniforms.uPointerActive = { value: 0 };
    shader.uniforms.uRes = { value: new THREE.Vector2(1, 1) };
    shader.fragmentShader =
      'uniform vec2 uPointer;\nuniform float uPointerActive;\nuniform vec2 uRes;\n' +
      shader.fragmentShader.replace(
        '#include <output_fragment>',
        `
        {
          vec2 screenUV = gl_FragCoord.xy / uRes;
          float pDist = distance(screenUV, uPointer);
          float pGlow = exp(-pDist * pDist * 16.0) * uPointerActive;
          outgoingLight += vec3(0.15, 0.22, 1.0) * pGlow * 1.1;
        }
        #include <output_fragment>
        `
      );
    out.current = {
      uPointer: shader.uniforms.uPointer,
      uPointerActive: shader.uniforms.uPointerActive,
      uRes: shader.uniforms.uRes,
    };
  };
}

const GLB_URL = '/v17/glbs/COLogo3d00004.glb';

/** Catches GLB load failures inside R3F and renders the fallback ring. */
class GLBErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    /* swallow — scene must keep rendering */
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function CoMarkInner() {
  const { scene: cachedScene } = useGLTF(GLB_URL);
  // useGLTF caches ONE scene object per URL and <primitive> re-parents it —
  // multiple simultaneous mounts (header chip, menu center, hero) would
  // steal the mesh from each other. Every instance renders its own clone.
  const scene = useMemo(() => cachedScene.clone(true), [cachedScene]);
  const groupRef = useRef<THREE.Group>(null!);
  const pointerUniforms = useRef<PointerUniforms | null>(null);
  const pointerActiveRef = useRef(0);
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  const idleFramesRef = useRef(0);

  const chromeMat = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: '#e6edf4',
      metalness: 0.95,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.6,
      ior: 1.45,
      reflectivity: 0.9,
    });
    addPointerGlow(mat, pointerUniforms);
    return mat;
  }, []);

  // Apply chrome material everywhere so the mark reads as one piece
  useEffect(() => {
    scene.traverse((obj: any) => {
      if (obj.isMesh) {
        obj.material = chromeMat;
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
    });
  }, [scene, chromeMat]);

  // Fit the GLB into a known bounding box so it doesn't dwarf or vanish
  const fitted = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const target = 2.2; // diameter we want in world units
    const s = target / maxDim;
    const center = new THREE.Vector3();
    box.getCenter(center);
    return { scale: s, center };
  }, [scene]);

  useFrame((state, dt) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.y = t * 0.12;
      // gentle bob — floats above the water line so it reads as the
      // centered focal point from the arrival camera, not sunk beneath
      // the opaque water plane.
      groupRef.current.position.y = 1.0 + Math.sin(t * 0.3) * 0.06;
    }
    if (pointerUniforms.current) {
      const size = state.size;
      const dpr = state.viewport.dpr;
      pointerUniforms.current.uRes.value.set(size.width * dpr, size.height * dpr);
      const uvX = state.pointer.x * 0.5 + 0.5;
      const uvY = state.pointer.y * 0.5 + 0.5;
      pointerUniforms.current.uPointer.value.set(uvX, uvY);
      const moved = prevPointer.current.distanceTo(state.pointer) > 0.0005;
      prevPointer.current.copy(state.pointer);
      idleFramesRef.current = moved ? 0 : idleFramesRef.current + 1;
      const target = idleFramesRef.current < 90 ? 1 : 0;
      pointerActiveRef.current += (target - pointerActiveRef.current) * Math.min(1, dt * 3);
      pointerUniforms.current.uPointerActive.value = pointerActiveRef.current;
    }
  });

  return (
    <group ref={groupRef} position={[0, 1.0, 0]}>
      {/* base plinth — anchors the mark visually into the firmament floor */}
      <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.5, 64]} />
        <meshBasicMaterial color={'#0333FF'} transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, -1.58, 0]}>
        <cylinderGeometry args={[1.05, 1.2, 0.08, 48]} />
        <meshStandardMaterial color={'#0a1620'} metalness={0.7} roughness={0.4} />
      </mesh>
      <group scale={fitted.scale} position={[-fitted.center.x * fitted.scale, -fitted.center.y * fitted.scale, -fitted.center.z * fitted.scale]}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

function CoMarkFallback() {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
    }
  });
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e6edf4',
        metalness: 0.95,
        roughness: 0.2,
      }),
    []
  );
  return (
    <group ref={groupRef} position={[0, 1.0, 0]}>
      <mesh>
        <torusGeometry args={[0.9, 0.12, 24, 96]} />
        <primitive object={mat} attach="material" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.9, 0.12, 24, 96]} />
        <primitive object={mat} attach="material" />
      </mesh>
    </group>
  );
}

export function HeroCoMark() {
  return (
    <GLBErrorBoundary fallback={<CoMarkFallback />}>
      <Suspense fallback={<CoMarkFallback />}>
        <CoMarkInner />
      </Suspense>
    </GLBErrorBoundary>
  );
}

useGLTF.preload(GLB_URL);
