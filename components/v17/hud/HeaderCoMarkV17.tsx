/**
 * COHESION SYNERGY v0.17 — Header CO-Mark (3D, top-left header slot)
 *
 * A tiny isolated R3F canvas (72×72) that loads the same GLB used at scene
 * origin, sized to fit a header chip without clashing with the nav. Slow
 * rotation, chrome material, generous padding so the mark is never clipped.
 *
 * Falls back to a procedural ring if the GLB fails to load — we never
 * break the header layout. Uses a self-contained ErrorBoundary so this
 * works identically on the flat home and inside the /world page.
 *
 * NO localStorage / sessionStorage. Module-scoped state only.
 */
'use client';
import {
  Component,
  ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const GLB_URL = '/v17/glbs/COLogo3d00004.glb';

class GLBErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    /* swallow — header must keep rendering */
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function InnerMark({ pulse, speed }: { pulse: boolean; speed: number }) {
  const { scene: cachedScene } = useGLTF(GLB_URL);
  // useGLTF caches ONE scene object per URL and <primitive> re-parents it —
  // multiple simultaneous mounts (header chip, menu center, hero) would
  // steal the mesh from each other. Every instance renders its own clone.
  const scene = useMemo(() => cachedScene.clone(true), [cachedScene]);
  const groupRef = useRef<THREE.Group>(null!);

  const chromeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2B2B2B',
        metalness: 0.95,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.4,
        ior: 1.45,
        reflectivity: 0.9,
      }),
    []
  );

  useEffect(() => {
    scene.traverse((obj: any) => {
      if (obj.isMesh) {
        obj.material = chromeMat;
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
    });
  }, [scene, chromeMat]);

  // Fit into a known box so the mark always reads at header size without clipping.
  // At camera z=2.6/fov=38deg the visible frustum height at the origin plane is
  // ~1.79 world units; target is kept well under that (not just under the
  // unrotated bounding box) because a rotating box's swept diagonal exceeds
  // its longest single-axis dimension — the old target (1.55) left ~0 margin
  // and clipped mid-rotation.
  const fitted = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const target = 1.1;
    const s = target / maxDim;
    const center = new THREE.Vector3();
    box.getCenter(center);
    return { scale: s, center };
  }, [scene]);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.y = t * speed;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.06;
      if (pulse) {
        groupRef.current.scale.setScalar(1 + Math.sin(t * 0.9) * 0.06);
      }
    }
  });

  return (
    <group ref={groupRef}>
      <group
        scale={fitted.scale}
        position={[
          -fitted.center.x * fitted.scale,
          -fitted.center.y * fitted.scale,
          -fitted.center.z * fitted.scale,
        ]}
      >
        <primitive object={scene} />
      </group>
    </group>
  );
}

function FallbackMark({ pulse, speed }: { pulse: boolean; speed: number }) {
  const groupRef = useRef<THREE.Group>(null!);
  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.y = t * speed;
      if (pulse) {
        groupRef.current.scale.setScalar(1 + Math.sin(t * 0.9) * 0.06);
      }
    }
  });
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2B2B2B',
        metalness: 0.95,
        roughness: 0.22,
      }),
    []
  );
  return (
    <group ref={groupRef}>
      <mesh>
        <torusGeometry args={[0.62, 0.09, 24, 80]} />
        <primitive object={mat} attach="material" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.09, 24, 80]} />
        <primitive object={mat} attach="material" />
      </mesh>
    </group>
  );
}

export interface HeaderCoMarkProps {
  /** Pixel size of the canvas viewport (square). Default 72. */
  size?: number;
  /** Aria label for the SVG-equivalent landmark */
  label?: string;
  /** Gentle scale-breathing on top of the rotation — "loader" feel. Default off. */
  pulse?: boolean;
  /** Rotation speed (rad/s-ish factor). Default 0.55 (header chip). Entry-page
   * loader usage should pass something slower, e.g. 0.22. */
  speed?: number;
  /** Suppress the header-chip halo background — used when the mark sits on
   * its own away from nav chrome (e.g. the entry gate). */
  halo?: boolean;
}

export function HeaderCoMarkV17({
  size = 72,
  label = 'COHESION mark',
  pulse = false,
  speed = 0.55,
  halo = true,
}: HeaderCoMarkProps) {
  return (
    <div
      role="img"
      aria-label={label}
      style={{
        width: size,
        height: size,
        // Internal padding ensures the GLB never grazes container edges,
        // and keeps it visually separated from neighbouring nav text.
        flexShrink: 0,
        position: 'relative',
        // Soft halo behind the mark — reads as a chrome chip in the SpatialOS shell
        background: halo
          ? 'radial-gradient(circle at 50% 45%, rgba(74,166,255,0.18) 0%, rgba(74,166,255,0.06) 40%, rgba(2,8,12,0) 75%)'
          : 'transparent',
      }}
    >
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 2.6], fov: 38 }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[2.5, 3, 2.5]} intensity={1.4} color="#B3B2DA" />
        <directionalLight position={[-2, -1, -2]} intensity={1.35} color="#0333FF" />
        <GLBErrorBoundary fallback={<FallbackMark pulse={pulse} speed={speed} />}>
          <Suspense fallback={<FallbackMark pulse={pulse} speed={speed} />}>
            <InnerMark pulse={pulse} speed={speed} />
          </Suspense>
        </GLBErrorBoundary>
      </Canvas>
    </div>
  );
}

useGLTF.preload(GLB_URL);
