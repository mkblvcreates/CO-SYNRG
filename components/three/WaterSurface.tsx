'use client';

import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree, extend } from '@react-three/fiber';
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';

extend({ Water });

/**
 * Realistic water normal map — multi-octave value noise summed into a
 * gradient field. Far more convincing than the previous single-sine
 * approach: the surface now reads as wind-driven chop with longer-wave
 * undulation underneath, not tiled bathroom tile.
 *
 * 512x512 RGBA (RG stores normal XY, B fixed to 1, A unused).
 */
function makeNormalTexture(size = 512): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);

  // Seeded value-noise lookup (cheap, deterministic)
  const rand = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const smooth = (t: number) => t * t * (3 - 2 * t);

  const value = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const a = rand(ix, iy);
    const b = rand(ix + 1, iy);
    const c = rand(ix, iy + 1);
    const d = rand(ix + 1, iy + 1);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  };

  const height = (u: number, v: number) => {
    // Long undulation + medium chop + fine micro-detail
    let h = 0;
    h += value(u * 2.0, v * 2.0) * 0.55;
    h += value(u * 5.0 + 1.3, v * 5.0 + 4.1) * 0.30;
    h += value(u * 11.0 + 7.7, v * 11.0 + 2.2) * 0.15;
    h += value(u * 23.0 + 0.5, v * 23.0 + 9.9) * 0.08;
    return h;
  };

  const step = 1.0 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x * step;
      const v = y * step;
      // Central-difference gradient for normal
      const hL = height(u - step, v);
      const hR = height(u + step, v);
      const hD = height(u, v - step);
      const hU = height(u, v + step);
      // Stronger relief = more interesting refraction in the Water shader
      const relief = 1.6;
      const dx = (hL - hR) * relief;
      const dy = (hD - hU) * relief;
      const r = Math.floor((dx * 0.5 + 0.5) * 255);
      const g = Math.floor((dy * 0.5 + 0.5) * 255);
      const b = 255;
      const i = (y * size + x) * 4;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipMapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

interface WaterSurfaceProps {
  sunDirection: THREE.Vector3;
  sunColor: string;
  waterColor: string;
}

export function WaterSurface({ sunDirection, sunColor, waterColor }: WaterSurfaceProps) {
  const ref = useRef<any>(null);
  const { scene } = useThree();
  const normalTexture = useMemo(() => makeNormalTexture(512), []);

  const water = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(220, 220, 1, 1);
    const w = new Water(geometry, {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals: normalTexture,
      sunDirection: sunDirection.clone(),
      sunColor: new THREE.Color(sunColor).getHex(),
      waterColor: new THREE.Color(waterColor).getHex(),
      // Pushed up from 2.8 → 5.5 for more dramatic refraction wobble
      distortionScale: 5.5,
      fog: !!scene.fog,
      alpha: 0.94,
    });
    w.rotation.x = -Math.PI / 2;
    w.position.y = 0;
    w.material.transparent = true;
    return w;
  }, [normalTexture, sunDirection, sunColor, waterColor, scene]);

  useEffect(() => {
    if (water.material.uniforms?.sunDirection)
      water.material.uniforms.sunDirection.value.copy(sunDirection);
    if (water.material.uniforms?.sunColor)
      water.material.uniforms.sunColor.value.set(sunColor);
    if (water.material.uniforms?.waterColor)
      water.material.uniforms.waterColor.value.set(waterColor);
  }, [water, sunDirection, sunColor, waterColor]);

  useFrame((_, dt) => {
    if (water.material.uniforms?.time) {
      // Slightly faster wave evolution so the chop reads at higher detail
      water.material.uniforms.time.value += dt * 0.72;
    }
  });

  return <primitive object={water} ref={ref} />;
}
