'use client';

import { useMemo, useRef, useImperativeHandle, useEffect, forwardRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { CO_MARK_PATH } from '@/lib/co-mark-path';
import { lightTrace } from '@/lib/light-trace-bus';

/**
 * Chrome CO mark — extruded from the real Cohesion SVG path.
 *
 * Premium UV reflection chrome: MeshPhysicalMaterial with iridescence,
 * clearcoat, high envMapIntensity. Sun/moon NEVER visible — the chrome
 * reflects only the HDRI environment + offscreen directionals.
 *
 * Exposes a CoMarkHandle so the spatial scroll director can drive the
 * Act II fracture: the base mark fades out, six piece copies drift apart
 * radially, then return to reassemble above the campus.
 */

export interface CoMarkHandle {
  group: THREE.Group | null;
  /** 0 = whole mark, 1 = fully fractured (pieces drift apart) */
  setFractureProgress: (t: number) => void;
  /** Force translate the whole mark group (used to raise pieces above campus) */
  setLift: (y: number) => void;
}

interface Props {
  position?: [number, number, number];
  scale?: number;
}

interface PieceConfig {
  dir: THREE.Vector3;
  tumble: THREE.Vector3;
  /** Clip plane local to the mark — normal vector, offset 0 */
  clipNormal: THREE.Vector3;
}

export const CoMark3D = forwardRef<CoMarkHandle, Props>(function CoMark3D(
  { position = [0, -0.4, -1.3], scale = 1 },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const baseRef = useRef<THREE.Group>(null);
  const fringeMat = useRef<THREE.ShaderMaterial>(null);
  const traceMat = useRef<THREE.ShaderMaterial>(null);
  const videoMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const fracture = useRef(0);
  const lift = useRef(0);

  // Chrome video plate — sourced from the original Cohesion logo render
  // (chroma-keyed to transparent VP9). Mapped to a plane behind the
  // procedural extrusion so highlights/anim from the source render show
  // through the silhouette. The procedural mesh provides the depth, the
  // video provides the authentic studio reflections.
  const videoTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const video = document.createElement('video');
    video.src = '/video/cohesion-chrome-mark.webm';
    video.crossOrigin = 'anonymous';
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = 'auto';
    // Best-effort autoplay; if blocked, the procedural mesh still reads
    // as chrome on its own so there is no visual break.
    video.play().catch(() => {});
    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      if (videoTexture) {
        const v = videoTexture.image as HTMLVideoElement | undefined;
        if (v && typeof v.pause === 'function') v.pause();
        videoTexture.dispose();
      }
    };
  }, [videoTexture]);

  const pieces: PieceConfig[] = useMemo(
    () => [
      { dir: new THREE.Vector3( 1.2,  0.6,  0.4), tumble: new THREE.Vector3(0.6, 0.4, 0.2), clipNormal: new THREE.Vector3( 1,  0.4, 0).normalize() },
      { dir: new THREE.Vector3(-1.1,  0.8,  0.3), tumble: new THREE.Vector3(0.3, 0.7, 0.5), clipNormal: new THREE.Vector3(-1,  0.4, 0).normalize() },
      { dir: new THREE.Vector3( 0.9, -0.4,  0.6), tumble: new THREE.Vector3(0.5, 0.2, 0.6), clipNormal: new THREE.Vector3( 0.6, -1, 0).normalize() },
      { dir: new THREE.Vector3(-0.8, -0.6,  0.5), tumble: new THREE.Vector3(0.2, 0.6, 0.3), clipNormal: new THREE.Vector3(-0.6, -1, 0).normalize() },
      { dir: new THREE.Vector3( 0.2,  1.0, -0.3), tumble: new THREE.Vector3(0.7, 0.3, 0.4), clipNormal: new THREE.Vector3( 0.2,  1, 0).normalize() },
      { dir: new THREE.Vector3(-0.3, -1.0, -0.2), tumble: new THREE.Vector3(0.4, 0.5, 0.7), clipNormal: new THREE.Vector3(-0.2, -1, 0).normalize() },
    ],
    [],
  );

  const pieceRefs = useRef<(THREE.Group | null)[]>([]);
  const pieceMats = useRef<THREE.MeshPhysicalMaterial[]>([]);

  const geometry = useMemo(() => {
    const loader = new SVGLoader();
    const svgString = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 379.4"><path fill-rule="evenodd" d="${CO_MARK_PATH}"/></svg>`;
    const data = loader.parse(svgString);
    const shapes: THREE.Shape[] = [];
    data.paths.forEach((p) => {
      const s = SVGLoader.createShapes(p);
      shapes.push(...s);
    });
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 18,
      bevelEnabled: true,
      bevelThickness: 1.2,
      bevelSize: 0.8,
      bevelSegments: 6,
      curveSegments: 64,
    });
    geo.center();
    const bbox = new THREE.Box3().setFromBufferAttribute(geo.attributes.position as THREE.BufferAttribute);
    const w = bbox.max.x - bbox.min.x;
    const targetWidth = 4.0;
    const s = targetWidth / w;
    geo.scale(s, -s, s);
    geo.computeVertexNormals();
    return geo;
  }, []);

  /** Chrome perfection — base + per-piece copies share spec */
  const makeChrome = () =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E8E8EC'),
      metalness: 0.98,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.6,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [120, 480],
      reflectivity: 1.0,
      sheen: 0.3,
      sheenColor: new THREE.Color(0.08, 0.10, 0.18),
      sheenRoughness: 0.5,
      ior: 1.45,
      envMapIntensity: 1.4,
      emissive: new THREE.Color('#7A8FFF'),
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 1.0,
    });

  const baseMaterial = useMemo(() => makeChrome(), []);

  // Per-piece materials w/ local-space clip planes that mask each piece
  // to a wedge of the silhouette. We only enable clip planes during
  // fracture so the base appears whole when fracture=0.
  const piecePlanes = useMemo(() => pieces.map((p) => new THREE.Plane(p.clipNormal.clone(), 0)), [pieces]);

  const pieceMatList = useMemo(() => {
    const arr: THREE.MeshPhysicalMaterial[] = [];
    for (let i = 0; i < pieces.length; i++) {
      const m = makeChrome();
      m.clippingPlanes = [piecePlanes[i]];
      m.clipShadows = true;
      m.opacity = 0; // start hidden — fade in when fracture > 0
      arr.push(m);
    }
    pieceMats.current = arr;
    return arr;
  }, [pieces, piecePlanes]);

  /**
   * Chrome plate material — wraps the chroma-keyed video render.
   * Sits as a plane just behind the procedural mesh so its highlights
   * read through the silhouette. Additive blending keeps it from
   * fighting the depth chrome of the extrusion.
   */
  const videoPlateMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      map: videoTexture ?? undefined,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.55,
      toneMapped: false,
    });
  }, [videoTexture]);

  /**
   * Subtle radial light-tracing VFX — SparkJS-style rays emanating from
   * the mark's center. Implemented as a fullscreen quad-aligned billboard
   * with an additive shader so it feels like the chrome is shedding
   * filaments of light. Strength swells with breath + during fracture.
   */
  const lightTraceMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.65 },
        uTint: { value: new THREE.Color('#A9C2FF') },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform float uTime;
        uniform float uIntensity;
        uniform vec3 uTint;

        // Hash for per-ray jitter
        float hash(float n) { return fract(sin(n) * 43758.5453); }

        void main() {
          vec2 p = vUv - 0.5;
          float r = length(p);
          float a = atan(p.y, p.x);

          // 36 radial rays with per-ray jitter + slow rotation
          float spokes = 36.0;
          float aRot = a + uTime * 0.05;
          float s = aRot * (spokes / 6.2831);
          float idx = floor(s);
          float jitter = hash(idx) * 0.6 + 0.4;
          float frac = fract(s);
          float rayMask = smoothstep(0.30, 0.50, abs(frac - 0.5));
          rayMask = 1.0 - rayMask;

          // Radial falloff — soft halo + outward tracing
          float core = exp(-r * 6.0) * 0.55;
          float trace = exp(-pow(abs(r - 0.32 + 0.06 * sin(uTime * 0.7 + idx)), 2.0) * 90.0);
          float ring = exp(-pow(abs(r - 0.18), 2.0) * 180.0) * 0.4;

          float energy = (core + trace * rayMask * jitter + ring) * uIntensity;
          // Soft envelope so the whole VFX disc fades at the edge
          energy *= smoothstep(0.55, 0.12, r);

          gl_FragColor = vec4(uTint * (1.2 + 0.4 * sin(uTime * 0.9 + idx)), energy);
        }
      `,
    });
  }, []);

  const fringeMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      uniforms: {
        uTime: { value: 0 },
        uScanFreq: { value: 220.0 },
        uScanStrength: { value: 0.18 },
        uFringe: { value: 0.10 },
        uRimPower: { value: 1.6 },
        uOpacity: { value: 1.0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalW;
        varying vec3 vViewW;
        varying vec2 vUv;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewW = normalize(cameraPosition - wp.xyz);
          vUv = uv;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec3 vNormalW;
        varying vec3 vViewW;
        varying vec2 vUv;
        uniform float uTime;
        uniform float uScanFreq;
        uniform float uScanStrength;
        uniform float uFringe;
        uniform float uRimPower;
        uniform float uOpacity;

        vec3 iridescence(float t) {
          return vec3(
            0.50 + 0.50 * cos(6.2831 * (t + 0.00)),
            0.50 + 0.50 * cos(6.2831 * (t + 0.33)),
            0.50 + 0.50 * cos(6.2831 * (t + 0.66))
          );
        }

        void main() {
          float fres = pow(1.0 - max(0.0, dot(normalize(vNormalW), normalize(vViewW))), uRimPower);
          float scan = sin((vUv.y + uTime * 0.06) * uScanFreq);
          scan = smoothstep(0.4, 1.0, scan) * uScanStrength;
          vec3 ird = iridescence(fres + uTime * 0.02);
          vec3 chroma = vec3(
            ird.r * (1.0 + uFringe),
            ird.g,
            ird.b * (1.0 - uFringe)
          );
          float alpha = clamp(fres * 0.85 + scan * 0.6, 0.0, 1.0) * uOpacity;
          gl_FragColor = vec4(chroma * (fres * 0.9 + scan * 0.7), alpha * 0.70);
        }
      `,
    });
  }, []);

  const easedSin = (phase: number) => {
    const s = Math.sin(phase);
    const m = (s + 1) * 0.5;
    const sm = m * m * (3 - 2 * m);
    return sm * 2 - 1;
  };

  useImperativeHandle(
    ref,
    () => ({
      get group() { return group.current; },
      setFractureProgress: (t: number) => { fracture.current = THREE.MathUtils.clamp(t, 0, 1); },
      setLift: (y: number) => { lift.current = y; },
    }),
    [],
  );

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    if (traceMat.current) {
      traceMat.current.uniforms.uTime.value = t;
    }

    // Breathing scale — relatively-prime periods
    const breath = 1 + Math.sin((t / 10) * Math.PI * 2) * 0.015;
    const driftY = easedSin((t / 18) * Math.PI * 2) * 0.18;
    const driftX = easedSin((t / 41) * Math.PI * 2) * 0.06;
    const rotY   = easedSin((t / 32) * Math.PI * 2) * 0.08;
    const rotXosc = easedSin((t / 24) * Math.PI * 2) * 0.04;

    const f = fracture.current;
    const ease = f * f * (3 - 2 * f);

    group.current.position.x = position[0] + driftX * (1 - ease * 0.5);
    group.current.position.y = position[1] + driftY * (1 - ease * 0.5) + lift.current;
    group.current.position.z = position[2];
    group.current.scale.setScalar(breath * scale);
    group.current.rotation.y = rotY;
    group.current.rotation.x = -0.14 + rotXosc;

    // Base mark fades out, pieces fade in
    baseMaterial.opacity = 1 - ease;
    baseMaterial.visible = baseMaterial.opacity > 0.01;
    if (videoMatRef.current) {
      videoMatRef.current.opacity = (1 - ease) * 0.55;
      videoMatRef.current.visible = videoMatRef.current.opacity > 0.01;
    }
    if (fringeMat.current) {
      fringeMat.current.uniforms.uTime.value = t;
      fringeMat.current.uniforms.uOpacity.value = 1 - ease;
    }
    if (traceMat.current) {
      // VFX swells with breath + during fracture (light tracing emerges)
      const swell = 0.55 + 0.25 * Math.sin((t / 7) * Math.PI * 2);
      const i = swell + ease * 0.6;
      traceMat.current.uniforms.uIntensity.value = i;
      // Publish to DOM listeners (reactive headlines, constellation orbs)
      lightTrace.set(i, t);
    }

    for (let i = 0; i < pieceRefs.current.length; i++) {
      const ref = pieceRefs.current[i];
      if (!ref) continue;
      const p = pieces[i];
      // pieces appear only when fracturing
      pieceMatList[i].opacity = ease;
      pieceMatList[i].visible = ease > 0.01;
      ref.position.x = p.dir.x * ease * 1.6;
      ref.position.y = p.dir.y * ease * 1.6;
      ref.position.z = p.dir.z * ease * 0.8;
      ref.rotation.x = p.tumble.x * ease * 1.0 + Math.sin(t * 0.3 + i) * 0.05 * ease;
      ref.rotation.y = p.tumble.y * ease * 1.0 + Math.cos(t * 0.4 + i) * 0.05 * ease;
      ref.rotation.z = p.tumble.z * ease * 0.8;
    }
  });

  return (
    <group ref={group} position={position} rotation={[-0.14, 0, 0]}>
      {/* Light-tracing VFX disc — sits behind everything, additive */}
      <mesh position={[0, 0, -0.6]} renderOrder={-1}>
        <planeGeometry args={[8, 8]} />
        <primitive ref={traceMat} object={lightTraceMaterial} attach="material" />
      </mesh>

      {/* Chrome video plate — chroma-keyed source render mapped to a
          plane sitting just behind the procedural extrusion */}
      {videoTexture && (
        <mesh position={[0, 0, -0.05]} renderOrder={-1}>
          <planeGeometry args={[5.2, 5.2]} />
          <primitive ref={videoMatRef} object={videoPlateMaterial} attach="material" />
        </mesh>
      )}

      {/* Base whole mark — visible when not fractured */}
      <group ref={baseRef}>
        <mesh geometry={geometry} material={baseMaterial} renderOrder={0} />
        <mesh geometry={geometry} scale={1.005} renderOrder={1}>
          <primitive ref={fringeMat} object={fringeMaterial} attach="material" />
        </mesh>
      </group>

      {/* Six clipped piece copies — visible only when fracture > 0 */}
      {pieces.map((_p, i) => (
        <group key={i} ref={(el) => { pieceRefs.current[i] = el; }}>
          <mesh geometry={geometry} material={pieceMatList[i]} renderOrder={2} />
        </group>
      ))}
    </group>
  );
});
