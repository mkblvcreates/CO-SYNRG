'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { KernelSize } from 'postprocessing';
import { PhotonOrb } from '@/components/three/PhotonOrb';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * v0.12 calibration — canonical WEL9 ring composition.
 *
 * Direction (locked from hashgraphvc.com + ibi.cash + holographic refs):
 *   • Volumetric inner-glow hologram orbs (no halftone, no wireframe)
 *   • Bright cyan emissive sigils floating softly inside each satellite
 *   • Solea·Crown at slot 1 carries Crown sigil (or stays Solea-violet at 6 o'clock)
 *   • Central Solea = larger volumetric glow aperture
 *   • Concentric ripple ground plane beneath the ring
 *   • Volumetric fog drift behind everything — no stars, no noise, no sparkle
 *   • Bloom + vignette post-processing for that liquid hologram quality
 *
 * Ring order clockwise from 12 o'clock:
 *   1. Solea·Crown   2. Origin    3. Belonging   4. Emergence   5. Return
 *   6. Blessings     7. Wholeness 8. Synergy     9. Cooperation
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

/**
 * RippleGround — concentric radial waves beneath the orb ring.
 * Smooth, animated, no noise grain.
 */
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
          // Concentric rings — slowly outward
          float rings = sin(r * 36.0 - uTime * 0.85);
          float band = smoothstep(0.82, 1.0, rings);
          // Falloff from centre (transparent hole) and from outer edge
          float core = smoothstep(0.05, 0.18, r);
          float edge = 1.0 - smoothstep(0.36, 0.5, r);
          float a = band * core * edge * 0.6;
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });
  }, []);

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh position={[0, -0.05, -1.1]} rotation={[-Math.PI / 2.4, 0, 0]} material={mat}>
      <planeGeometry args={[9, 9, 1, 1]} />
    </mesh>
  );
}

/**
 * VolumetricFog — slow drifting soft radial cloud behind everything.
 * Analytic soft blobs only — no noise, no stars, no sparkle.
 */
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

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh position={[0, 0, -3.5]} material={mat}>
      <planeGeometry args={[16, 10, 1, 1]} />
    </mesh>
  );
}

/**
 * AmbientHaze — subtle near-camera volumetric haze plane that softens
 * the ring and gives that underwater "between camera and orb" feel.
 */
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
          // soft drifting clouds
          float a = blob(p, vec2(0.3 + sin(t * 0.8) * 0.05, 0.55 + cos(t) * 0.04), 0.35);
          float b = blob(p, vec2(0.7 + cos(t * 0.5) * 0.06, 0.45 + sin(t * 0.9) * 0.05), 0.32);
          float density = clamp(a * 0.5 + b * 0.5, 0.0, 1.0);
          gl_FragColor = vec4(uColor, density * 0.12);
        }
      `,
    });
  }, []);

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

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

      {/* Central Solea — photon-cloud projection aperture */}
      <PhotonOrb
        position={[0, 0.15, 0]}
        scale={SOLEA_SCALE}
        glowColor="#9FE4FF"
        coreColor="#5A8FFF"
        soleaMode
        seed={0}
        breathHz={0.18}
      />

      {/* 9 ring satellites — Crown satellite stays at satellite density so the
          glyph reads clearly through the violet field. */}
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

export default function CalibrationPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#05030B',
        padding: '32px 28px 56px',
        color: '#E8DDFF',
      }}
    >
      <header style={{ marginBottom: 24 }}>
        <div
          style={{
            fontFamily: 'monospace',
            fontSize: 11,
            letterSpacing: '0.34em',
            color: '#C8A4FF',
            opacity: 0.78,
            textTransform: 'uppercase',
          }}
        >
          COHESION SYNERGY · V0.12 · ACT I · WEL9 RING · VOLUMETRIC HOLOGRAM
        </div>
        <h1
          style={{
            fontFamily: 'OffBit 101Bold, monospace',
            fontSize: 'clamp(28px, 3.8vw, 44px)',
            letterSpacing: '0.04em',
            margin: '8px 0 6px',
            textTransform: 'uppercase',
          }}
        >
          Solea + 9 satellites · canonical Origin Gates
        </h1>
        <p
          style={{
            fontFamily: 'monospace',
            fontSize: 12,
            color: '#A8B3CC',
            maxWidth: 760,
            lineHeight: 1.6,
            opacity: 0.85,
          }}
        >
          Photon point-cloud projection. Satellites ~7,500 / Solea ~11,000 additive
          sprite points distributed in a sphere volume — not a body, a depth field.
          LED-matrix grain, density-driven brightness, per-point twinkle, slow
          dreamy cloud rotation. Sigils sampled from PNG alpha into ~1,400 photon
          dots — the glyphs ARE point clouds, not pasted planes. Concentric ripple
          ground, drifting violet fog, ambient haze. Bloom 1.05 / radius 0.95 for
          dreamy photon smear depth.
        </p>
      </header>

      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          maxWidth: 1280,
          background:
            'radial-gradient(ellipse at 50% 42%, #2a1148 0%, #150823 55%, #08040f 100%)',
          borderRadius: 16,
          overflow: 'hidden',
          border: '1px solid rgba(200,164,255,0.22)',
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 5.2], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          dpr={[1, 1.5]}
          style={{ position: 'absolute', inset: 0 }}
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

        <CornerBrackets />

        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 28,
            fontFamily: 'monospace',
            fontSize: 11,
            letterSpacing: '0.28em',
            color: '#C8A4FF',
            textTransform: 'uppercase',
            opacity: 0.86,
          }}
        >
          SECTION 01 · ARRIVAL
        </div>
        <div
          style={{
            position: 'absolute',
            top: 22,
            right: 28,
            fontFamily: 'monospace',
            fontSize: 11,
            letterSpacing: '0.28em',
            color: '#9FE4FF',
            opacity: 0.7,
            textTransform: 'uppercase',
          }}
        >
          DESCENT · 00:00:00:000
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 28,
            fontFamily: 'monospace',
            fontSize: 10,
            letterSpacing: '0.22em',
            color: '#A8B3CC',
            opacity: 0.7,
            textTransform: 'uppercase',
          }}
        >
          REGEN · RESTORE · EMERGE
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            right: 28,
            fontFamily: 'monospace',
            fontSize: 10,
            letterSpacing: '0.22em',
            color: '#A8B3CC',
            opacity: 0.7,
            textTransform: 'uppercase',
          }}
        >
          WEL9 · ACT I
        </div>
      </div>

      <footer
        style={{
          marginTop: 28,
          fontFamily: 'monospace',
          fontSize: 10,
          letterSpacing: '0.18em',
          color: '#6B7A99',
          textTransform: 'uppercase',
          opacity: 0.6,
        }}
      >
        Capital materials remain preliminary and informational unless governed by executed agreements.
      </footer>
    </main>
  );
}

function CornerBrackets() {
  const stroke = 'rgba(200,164,255,0.55)';
  const size = 22;
  const w = 1.5;
  const common: React.CSSProperties = {
    position: 'absolute',
    width: size,
    height: size,
    pointerEvents: 'none',
  };
  return (
    <>
      <div style={{ ...common, top: 10, left: 10, borderTop: `${w}px solid ${stroke}`, borderLeft: `${w}px solid ${stroke}` }} />
      <div style={{ ...common, top: 10, right: 10, borderTop: `${w}px solid ${stroke}`, borderRight: `${w}px solid ${stroke}` }} />
      <div style={{ ...common, bottom: 10, left: 10, borderBottom: `${w}px solid ${stroke}`, borderLeft: `${w}px solid ${stroke}` }} />
      <div style={{ ...common, bottom: 10, right: 10, borderBottom: `${w}px solid ${stroke}`, borderRight: `${w}px solid ${stroke}` }} />
    </>
  );
}
