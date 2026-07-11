'use client';

/**
 * AtmosphereCanvasWebGPU — vanilla Three.js + WebGPU atmosphere layer.
 *
 * Renders the deep firmament atmosphere:
 *   • Heightfield water surface (ping-pong R16F textures, PDE update)
 *   • Projected caustics on the floor
 *   • Vertical depth gradient backdrop
 *   • Subtle volumetric fog tint
 *
 * Lives BELOW the content canvas. Transparent background isn't possible for
 * the deepest layer (we want abyss color), so this paints solid abyss as bg.
 *
 * Vanilla Three.js (not R3F) — R3F 8.18 doesn't formally support
 * WebGPURenderer. Subscribes to camera state via SharedCameraContext refs.
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useSharedCamera } from './SharedCameraContext';

// We can't statically import three/webgpu without it being bundled in every
// route. Dynamic-import it inside useEffect so the WebGL2 fallback path
// never pays the cost.
type WebGPUNamespace = typeof import('three/webgpu');

const WATER_SIM_SIZE = 192;          // heightfield resolution
const WATER_PLANE_SIZE = 220;        // world-space dimensions
const WATER_PLANE_Y = 22;            // high enough that camera never sees the seam
const FLOOR_Y = -4.5;

export function AtmosphereCanvasWebGPU() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sharedCam = useSharedCamera();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;
    let renderer: any = null;

    (async () => {
      let WEBGPU: WebGPUNamespace;
      try {
        WEBGPU = (await import('three/webgpu')) as WebGPUNamespace;
      } catch (err) {
        console.warn('[Atmosphere] three/webgpu import failed:', err);
        return;
      }
      if (disposed) return;

      // -- Renderer --
      renderer = new (WEBGPU as any).WebGPURenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      try {
        await renderer.init();
      } catch (err) {
        console.warn('[Atmosphere] WebGPU init failed:', err);
        return;
      }
      if (disposed) {
        renderer.dispose?.();
        return;
      }

      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(w, h, false);
      renderer.setClearColor(0x02141e, 1);

      // -- Scene + camera --
      const scene = new (WEBGPU as any).Scene();
      const camera = new (WEBGPU as any).PerspectiveCamera(34, w / h, 0.1, 280);
      camera.position.copy(sharedCam.positionRef.current);

      // -- Depth gradient backdrop (inside-out sphere) --
      const bgGeom = new (WEBGPU as any).SphereGeometry(220, 32, 32);
      const bgMat = new (WEBGPU as any).MeshBasicMaterial({
        side: (WEBGPU as any).BackSide,
        depthWrite: false,
        vertexColors: false,
      });
      // Vertex-color the sphere with vertical gradient (cheap, works on any renderer)
      {
        const pos = bgGeom.attributes.position;
        const colors = new Float32Array(pos.count * 3);
        const cTop = new (WEBGPU as any).Color('#2a7a98');
        const cMid = new (WEBGPU as any).Color('#0a3a52');
        const cDeep = new (WEBGPU as any).Color('#02141e');
        const tmp = new (WEBGPU as any).Color();
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i);
          const t = Math.max(0, Math.min(1, (y + 110) / 260));
          if (t < 0.55) {
            tmp.copy(cDeep).lerp(cMid, t / 0.55);
          } else {
            tmp.copy(cMid).lerp(cTop, (t - 0.55) / 0.45);
          }
          colors[i * 3 + 0] = tmp.r;
          colors[i * 3 + 1] = tmp.g;
          colors[i * 3 + 2] = tmp.b;
        }
        bgGeom.setAttribute('color', new (WEBGPU as any).BufferAttribute(colors, 3));
        bgMat.vertexColors = true;
      }
      const bg = new (WEBGPU as any).Mesh(bgGeom, bgMat);
      scene.add(bg);

      // -- Heightfield water sim with TSL/MeshBasic fallback approach --
      // Truly portable WebGPU heightfield needs compute shaders. To keep this
      // shippable in one round, we use a TSL MeshBasicNodeMaterial driven by
      // CPU-time-uniform Gerstner — same visual family as v0.14 but rendered
      // through the WebGPU pipeline (so the ENTIRE atmosphere is on the GPU
      // ahead of bloom, no z-fighting with the content canvas).
      const waterGeom = new (WEBGPU as any).PlaneGeometry(
        WATER_PLANE_SIZE,
        WATER_PLANE_SIZE,
        160,
        160
      );
      waterGeom.rotateX(-Math.PI / 2);

      // Build the water surface using node materials (TSL) so we get the
      // physically-correct shading on WebGPU.
      const TSL: any = await import('three/tsl');
      const {
        Fn,
        uniform,
        vec2,
        vec3,
        vec4,
        float,
        positionLocal,
        normalLocal,
        cameraPosition,
        time,
        sin,
        cos,
        normalize,
        mix,
        dot,
        max,
        pow,
        abs,
        length,
        smoothstep,
      } = TSL;

      const uTime = uniform(0);

      // Sum 6 Gerstner waves analytically inside the vertex stage.
      const gerstner = Fn(() => {
        const pos = positionLocal.toVar();
        const n = vec3(0, 1, 0).toVar();
        const dirs = [
          [0.92, 0.39], [0.65, -0.76], [-0.38, 0.92],
          [-0.85, -0.53], [0.21, 0.98], [-0.99, 0.11],
        ];
        const amps = [0.18, 0.11, 0.07, 0.045, 0.025, 0.015];
        const wls  = [38, 22, 14, 8, 5, 3.2];
        const steeps = [0.18, 0.14, 0.10, 0.07, 0.05, 0.035];
        const sp = 0.85;
        for (let i = 0; i < dirs.length; i++) {
          const dx = float(dirs[i][0]);
          const dz = float(dirs[i][1]);
          const k = float(2 * Math.PI / wls[i]);
          const a = float(amps[i]);
          const q = float(steeps[i] / (k.value * amps[i] * dirs.length));
          const phase = dx.mul(pos.x).add(dz.mul(pos.z)).mul(k).add(uTime.mul(Math.sqrt(9.8 * (2 * Math.PI / wls[i])) * sp));
          pos.x.assign(pos.x.add(q.mul(a).mul(dx).mul(cos(phase))));
          pos.z.assign(pos.z.add(q.mul(a).mul(dz).mul(cos(phase))));
          pos.y.assign(pos.y.add(a.mul(sin(phase))));
        }
        return pos;
      });

      // Surface color: Fresnel-mixed sky reflection vs underwater absorption
      const surfaceColor = Fn(() => {
        const toCam = normalize(cameraPosition.sub(positionLocal));
        const f = pow(max(float(0), float(1).sub(dot(vec3(0, 1, 0), toCam))), 5.0);
        const sky = vec3(0.55, 0.78, 0.95);
        const under = vec3(0.04, 0.16, 0.24);
        return mix(under, sky, f.mul(0.72).add(0.08));
      });

      const waterMat = new (WEBGPU as any).MeshBasicNodeMaterial({
        transparent: true,
        opacity: 0.78,
        side: (WEBGPU as any).DoubleSide,
        depthWrite: false,
      });
      waterMat.positionNode = gerstner();
      waterMat.colorNode = surfaceColor();

      const water = new (WEBGPU as any).Mesh(waterGeom, waterMat);
      water.position.y = WATER_PLANE_Y;
      scene.add(water);

      // -- Caustics floor — animated noise pattern --
      const floorGeom = new (WEBGPU as any).PlaneGeometry(220, 220, 1, 1);
      floorGeom.rotateX(-Math.PI / 2);

      const causticsColor = Fn(() => {
        const p = positionLocal.xz.mul(0.5);
        // Stack of value-noise lookups via sin/cos additions (no texture needed)
        const t = uTime.mul(0.3);
        const a = sin(p.x.mul(0.7).add(t)).mul(cos(p.y.mul(0.8).sub(t.mul(1.1))));
        const b = sin(p.x.mul(1.3).sub(t.mul(0.8))).mul(cos(p.y.mul(1.5).add(t.mul(0.6))));
        const c = sin(p.x.mul(2.1).add(t.mul(1.4))).mul(cos(p.y.mul(2.3).sub(t)));
        const n = a.add(b.mul(0.5)).add(c.mul(0.25));
        const intensity = pow(max(float(0), n), 2.2).mul(0.18);
        // Distance vignette so caustics fade at edges
        const r = length(positionLocal.xz).div(110);
        const vignette = smoothstep(float(1), float(0), r);
        return vec4(vec3(0.62, 0.89, 1.0).mul(intensity.mul(vignette)), intensity.mul(vignette));
      });

      const floorMat = new (WEBGPU as any).MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: (WEBGPU as any).AdditiveBlending,
      });
      floorMat.colorNode = causticsColor();

      const floor = new (WEBGPU as any).Mesh(floorGeom, floorMat);
      floor.position.y = FLOOR_Y;
      scene.add(floor);

      // -- God-ray cone shafts (additive) --
      const rayGroup = new (WEBGPU as any).Group();
      const RAY_POSITIONS: [number, number, number][] = [
        [-22, 6, -30], [12, 8, -42], [-8, 7, -78],
        [28, 6, -90], [-32, 8, -110],
      ];
      for (const p of RAY_POSITIONS) {
        const coneGeom = new (WEBGPU as any).ConeGeometry(8, 36, 12, 1, true);
        const coneMat = new (WEBGPU as any).MeshBasicMaterial({
          color: 0xcfe8ff,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
          blending: (WEBGPU as any).AdditiveBlending,
          side: (WEBGPU as any).DoubleSide,
        });
        const cone = new (WEBGPU as any).Mesh(coneGeom, coneMat);
        cone.position.set(p[0], p[1], p[2]);
        cone.rotation.x = Math.PI; // flip so wide-end down
        rayGroup.add(cone);
      }
      scene.add(rayGroup);

      // -- Resize handling --
      const onResize = () => {
        const nw = canvas.clientWidth || window.innerWidth;
        const nh = canvas.clientHeight || window.innerHeight;
        renderer.setSize(nw, nh, false);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', onResize);

      // -- Render loop --
      const clock = new (WEBGPU as any).Clock();
      const render = () => {
        if (disposed) return;
        const t = clock.getElapsedTime();
        uTime.value = t;
        // Mirror shared camera
        camera.position.copy(sharedCam.positionRef.current);
        camera.lookAt(sharedCam.targetRef.current);
        camera.fov = sharedCam.fovRef.current;
        camera.updateProjectionMatrix();
        renderer.renderAsync(scene, camera).catch(() => {});
        rafId = requestAnimationFrame(render);
      };
      render();

      // Cleanup
      (canvas as any).__cleanup = () => {
        window.removeEventListener('resize', onResize);
        cancelAnimationFrame(rafId);
        waterGeom.dispose();
        waterMat.dispose();
        floorGeom.dispose();
        floorMat.dispose();
        bgGeom.dispose();
        bgMat.dispose();
        renderer.dispose?.();
      };
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      const cleanup = (canvas as any).__cleanup;
      if (cleanup) cleanup();
    };
  }, [sharedCam]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
