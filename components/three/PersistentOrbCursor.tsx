'use client';

import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Persistent orb-cursor. Mounted in the root layout — never unmounted between routes.
 * Renders in a fixed-position R3F canvas at z-index 9999. Pointer-events: none.
 * Desktop: tracks mouse with lerp. Mobile: tracks last touch / scroll centerline.
 */
export function PersistentOrbCursor() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{ contain: 'strict' }}
    >
      <Canvas
        orthographic
        camera={{ position: [0, 0, 10], zoom: 1, near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: true, premultipliedAlpha: false }}
        style={{ background: 'transparent' }}
        dpr={[1, 2]}
      >
        <OrbScene />
      </Canvas>
    </div>
  );
}

function OrbScene() {
  const { size, viewport } = useThree();
  const ref = useRef<THREE.Points>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const isHover = useRef(false);
  const tintMix = useRef(0);
  const [particles] = useState(() => generateOrbParticles(260, 0.18));

  // Match orthographic units to pixel coords for easy positioning.
  // Resize ortho camera frustum to viewport.
  const { camera } = useThree();
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.left = -size.width / 2;
    cam.right = size.width / 2;
    cam.top = size.height / 2;
    cam.bottom = -size.height / 2;
    cam.updateProjectionMatrix();
  }, [size, camera]);

  useEffect(() => {
    let lastTouchY = 0;
    const onMove = (e: PointerEvent) => {
      // convert clientX/Y to centered coords
      target.current.x = e.clientX - size.width / 2;
      target.current.y = -(e.clientY - size.height / 2);
      // Detect interactive hover for tint
      const el = document.elementFromPoint(e.clientX, e.clientY);
      isHover.current = !!el?.closest('a, button, [role="button"], [data-hover]');
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      lastTouchY = t.clientY;
      target.current.x = t.clientX - size.width / 2;
      target.current.y = -(t.clientY - size.height / 2);
    };
    const onScroll = () => {
      // On mobile, drift orb along scroll centerline
      if (window.innerWidth > 768) return;
      const y = window.scrollY;
      target.current.x = (Math.sin(y * 0.002) * size.width * 0.18);
      target.current.y = -(size.height * 0.28) + Math.cos(y * 0.0015) * 30;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    // initial position center
    target.current.x = 0;
    target.current.y = 0;
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('scroll', onScroll);
    };
  }, [size]);

  useFrame((state, dt) => {
    const lerp = Math.min(1, dt * 7); // ~0.08-0.12 per frame
    current.current.x += (target.current.x - current.current.x) * lerp;
    current.current.y += (target.current.y - current.current.y) * lerp;
    const t = state.clock.elapsedTime;
    // breathing 10s cycle: scale 0.92 .. 1.08
    const breath = 1 + Math.sin((t / 10) * Math.PI * 2) * 0.08;
    // hover tint mix
    const goal = isHover.current ? 1 : 0;
    tintMix.current += (goal - tintMix.current) * Math.min(1, dt * 5);
    if (ref.current) {
      ref.current.position.set(current.current.x, current.current.y, 0);
      const scale = breath * (1 + tintMix.current * 0.15);
      ref.current.scale.setScalar(scale * 32); // pixel size
      const mat = ref.current.material as THREE.PointsMaterial;
      const ivory = new THREE.Color('#F4F2EE');
      const indigo = new THREE.Color('#0333FF');
      mat.color.copy(ivory).lerp(indigo, tintMix.current * 0.85);
      mat.opacity = 0.85 - tintMix.current * 0.1;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length / 3}
          array={particles}
          itemSize={3}
          args={[particles, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={1.2}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.85}
        color="#F4F2EE"
      />
    </points>
  );
}

function generateOrbParticles(count: number, radius: number): Float32Array {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // gaussian cluster + outer wisp
    const r = radius * (Math.sqrt(-2 * Math.log(Math.random())) * 0.5 + Math.random() * 0.18);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    arr[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = r * Math.cos(phi);
  }
  return arr;
}
