'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { KernelSize } from 'postprocessing';
import { useMemo } from 'react';
import * as THREE from 'three';
import { PhotonOrb } from './PhotonOrb';

/**
 * PhotonHologramScene — v0.12 canonical WEL9 ring composition.
 *
 * Self-contained Canvas + post-processing scene. Mount as a full-bleed
 * layer behind the Section 01 hero. Includes:
 *
 *   • 1 central Solea + 9 ring satellites (photon point clouds, ~7,500 pts each)
 *   • Sigils sampled from PNG alpha (point-cloud glyphs)
 *   • VolumetricFog drift, RippleGround concentric waves, AmbientHaze
 *   • EffectComposer with Bloom (1.05 / 0.12 / 0.95) + Vignette
 *
 * No localStorage. WebGL2, DPR [1, 1.5]. Honors the canonical 9-orb constraint.
 */

const RING_RADIUS = 1.85;
const SOLEA_SCALE = 0.95;
const SAT_SCALE = 0.42;

interface RingSlot {
  name: string;
  glyph: string | null;
  solea?: boolean;
}

const RING: RingSlot[] = [
  { name: 'Solea·Crown', glyph: '/glyphs/01-crown.png', solea: true },
  { name: 'Origin',      glyph: '/glyphs/02-origin.png' },
  { name: 'Belonging',   glyph: '/glyphs/03-belonging.png' },
  { name: 'Emergence',   glyph: '/glyphs/04-emergence.png' },
  { name: 'Return',      glyph: '/glyphs/05-return.png' },
  { name: 'Blessings',   glyph: '/glyphs/06-blessings.png' },
  { name: 'Wholeness',   glyph: '/glyphs/07-wholeness.png' },
  { name: 'Synergy',     glyph: '/glyphs/08-synergy.png' },
  { name: 'Cooperation', glyph: '/glyphs/09-cooperation.png' },
];

function RippleGround() {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#6FA8FF') },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          float r = length(c);
          float rings = sin(r * 36.0 - uTime * 0.85);
          float band = smoothstep(0.82, 1.0, rings);
          float falloff = smoothstep(0.5, 0.0, r);
          float a = band * falloff * 0.55;
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });
  }, []);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return (
    <mesh position={[0, -1.0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
      <planeGeometry args={[7, 7, 1, 1]} />
    </mesh>
  );
}

function VolumetricFog() {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color('#3a1e72') },
        uColorB: { value: new THREE.Color('#0a0420') },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec2 vUv;
        float blob(vec2 p, vec2 c, float r) {
          return smoothstep(r, 0.0, length(p - c));
        }
        void main() {
          vec2 p = vUv;
          float t = uTime * 0.04;
          float a = blob(p, vec2(0.42 + sin(t) * 0.06, 0.52 + cos(t * 0.7) * 0.05), 0.45);
          float b = blob(p, vec2(0.62 + cos(t * 0.9) * 0.07, 0.48 + sin(t * 0.6) * 0.06), 0.42);
          float c = blob(p, vec2(0.5 + sin(t * 0.3) * 0.05, 0.42 + cos(t * 1.1) * 0.06), 0.48);
          float density = clamp(a * 0.6 + b * 0.5 + c * 0.55, 0.0, 1.0);
          vec3 col = mix(uColorB, uColorA, density);
          gl_FragColor = vec4(col, 0.85 * density);
        }
      `,
    });
  }, []);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return (
    <mesh position={[0, 0, -3.5]} material={mat}>
      <planeGeometry args={[16, 10, 1, 1]} />
    </mesh>
  );
}

function AmbientHaze() {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#7A4FFF') },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        float blob(vec2 p, vec2 c, float r) {
          return smoothstep(r, 0.0, length(p - c));
        }
        void main() {
          vec2 p = vUv;
          float t = uTime * 0.06;
          float a = blob(p, vec2(0.3 + sin(t * 0.8) * 0.05, 0.55 + cos(t) * 0.04), 0.35);
          float b = blob(p, vec2(0.7 + cos(t * 0.5) * 0.06, 0.45 + sin(t * 0.9) * 0.05), 0.32);
          float density = clamp(a * 0.5 + b * 0.5, 0.0, 1.0);
          gl_FragColor = vec4(uColor, density * 0.12);
        }
      `,
    });
  }, []);
  useFrame((s) => { mat.uniforms.uTime.value = s.clock.elapsedTime; });
  return (
    <mesh position={[0, 0, 2.5]} material={mat}>
      <planeGeometry args={[18, 12, 1, 1]} />
    </mesh>
  );
}

function HeroScene() {
  const positions = useMemo(() => {
    return RING.map((slot, i) => {
      const angle = (i / RING.length) * Math.PI * 2 - Math.PI / 2;
      return {
        ...slot,
        idx: i,
        position: [
          Math.cos(angle) * RING_RADIUS,
          Math.sin(angle) * RING_RADIUS * 0.78 + 0.15,
          i % 2 === 0 ? -0.06 : 0.1,
        ] as [number, number, number],
      };
    });
  }, []);

  return (
    <>
      <ambientLight intensity={0.22} />
      <pointLight position={[3, 3, 4]} intensity={0.45} color="#9FE4FF" />
      <pointLight position={[-3, -2, 2]} intensity={0.22} color="#8A5FFF" />

      <VolumetricFog />
      <RippleGround />
      <AmbientHaze />

      <PhotonOrb
        position={[0, 0.15, 0]}
        scale={SOLEA_SCALE}
        glowColor="#9FE4FF"
        coreColor="#5A8FFF"
        soleaMode
        seed={0}
        breathHz={0.18}
      />

      {positions.map((slot) => (
        <PhotonOrb
          key={slot.idx}
          position={slot.position}
          scale={SAT_SCALE}
          glowColor={slot.solea ? '#B59CE6' : '#9FE4FF'}
          coreColor={slot.solea ? '#5A4AB0' : '#2EA8FF'}
          glyphUrl={slot.glyph}
          glyphTint={slot.solea ? '#F2FBFF' : '#E7F8FF'}
          glyphSize={0.78}
          pointCount={slot.solea ? 6500 : undefined}
          seed={slot.idx + 1}
          breathHz={0.32 + (slot.idx % 3) * 0.04}
          soleaMode={slot.solea}
        />
      ))}
    </>
  );
}

export interface PhotonHologramSceneProps {
  /** Canvas style override. Default: absolute fill. */
  style?: React.CSSProperties;
  /** Camera fov. Default 38. */
  fov?: number;
}

export function PhotonHologramScene({
  style,
  fov = 38,
}: PhotonHologramSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      style={{ position: 'absolute', inset: 0, ...style }}
    >
      <HeroScene />
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={1.05}
          luminanceThreshold={0.12}
          luminanceSmoothing={0.75}
          radius={0.95}
          mipmapBlur
          kernelSize={KernelSize.LARGE}
        />
        <Vignette eskil={false} offset={0.18} darkness={0.72} />
      </EffectComposer>
    </Canvas>
  );
}
