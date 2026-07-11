'use client';

import { forwardRef, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * NeuronOrb v4 — volumetric glow hologram orb.
 *
 * Direction (locked from hashgraphvc.com + ibi.cash + user holographic refs):
 *   • Pure volumetric inner glow — radial cyan light, falls off smoothly
 *   • Fresnel rim halo — soft bright silhouette bloom
 *   • No surface texture, no dots, no wireframe
 *   • Optional faint emissive sigil floating inside the orb (low opacity, additive)
 *   • Bloom post-processing does most of the lift (configured upstream in Canvas)
 *
 * Render note: this orb assumes EffectComposer with a Bloom pass wraps the
 * scene at the Canvas level. The orb body alone is intentionally subtle —
 * Bloom + the underwater fog/ripple/particulate ambient layer is what
 * produces the liquid hologram feel of the reference set.
 */

export interface NeuronOrbProps {
  position: [number, number, number];
  scale?: number;
  /** Glow color — core + rim. */
  glowColor?: string;
  /** Deep core color, blends out as we approach the rim. */
  coreColor?: string;
  /** Glyph image url (transparent PNG). */
  glyphUrl?: string | null;
  /** Tint applied to the sigil. */
  glyphTint?: string;
  /** Sigil plane size in orb-local units. */
  glyphSize?: number;
  /** If true, render in Solea mode: brighter core, slightly larger glow. */
  soleaMode?: boolean;
  seed?: number;
  breathHz?: number;
}

export function NeuronOrb({
  position,
  scale = 1,
  glowColor = '#9FE4FF',
  coreColor = '#2EA8FF',
  glyphUrl = null,
  glyphTint = '#E7F8FF',
  glyphSize = 0.95,
  soleaMode = false,
  seed = 0,
  breathHz = 0.32,
}: NeuronOrbProps) {
  const group = useRef<THREE.Group>(null);
  const glyphRef = useRef<THREE.Group>(null);

  /**
   * Volumetric inner-glow shader — additive radial falloff.
   * Brightest at centre, fades to transparent at the rim, with a
   * vertical lift so the top reads brighter (lit from above).
   */
  const glowMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGlow: { value: new THREE.Color(glowColor) },
        uCore: { value: new THREE.Color(coreColor) },
        uIntensity: { value: soleaMode ? 0.55 : 0.42 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vec4 viewPos = viewMatrix * worldPos;
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-viewPos.xyz);
          gl_Position = projectionMatrix * viewPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uGlow;
        uniform vec3 uCore;
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vLocal;

        // faint isotropic dot fill inside the body (very subtle interior texture)
        float interiorDots(vec3 p) {
          vec2 uv = p.xy * 8.0;
          vec2 g = fract(uv) - 0.5;
          float d = length(g);
          return smoothstep(0.38, 0.22, d);
        }

        void main() {
          // Vertical lift — top brighter
          float vlift = smoothstep(-0.8, 0.9, vNormal.y);
          // Fresnel rim — strong on silhouette
          float fres = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.8);
          // Front-face mask
          float face = max(dot(vNormal, vViewDir), 0.0);
          // faint interior dot texture, only visible on the body, not on the rim
          float dots = interiorDots(vLocal) * face * 0.12;

          // Subtle breath
          float breath = 0.94 + 0.06 * sin(uTime * 0.65);

          vec3 col = mix(uCore, uGlow, vlift * 0.5 + fres * 0.8);

          // Body alpha: hollow interior (just faint dots + soft tint) + strong rim
          float bodyAlpha = face * (0.04 + 0.05 * vlift) + dots + fres * 0.32;
          float a = clamp(bodyAlpha * breath * uIntensity, 0.0, 1.0);
          gl_FragColor = vec4(col, a);
        }
      `,
    });
  }, [glowColor, coreColor, soleaMode]);

  // Tiny held core — only present in Solea mode, otherwise the orb is hollow
  const coreMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: glowColor,
      transparent: true,
      opacity: soleaMode ? 0.18 : 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [glowColor, soleaMode]);

  // Outer halo bloom — second concentric sphere for soft volumetric edge
  const haloMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uGlow: { value: new THREE.Color(glowColor) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vec4 viewPos = viewMatrix * worldPos;
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-viewPos.xyz);
          gl_Position = projectionMatrix * viewPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uGlow;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          // BackSide rendering — fresnel reads as outer halo around silhouette
          float fres = pow(max(1.0 - dot(vNormal, vViewDir), 0.0), 3.0);
          float a = fres * 0.16;
          gl_FragColor = vec4(uGlow, a);
        }
      `,
    });
  }, [glowColor]);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const breath = 1 + Math.sin(t * breathHz * 2 * Math.PI + seed) * 0.035;
    group.current.scale.setScalar(scale * breath);
    group.current.position.x = position[0] + Math.sin(t * 0.18 + seed * 1.3) * 0.06;
    group.current.position.y = position[1] + Math.cos(t * 0.15 + seed * 2.1) * 0.05;

    glowMaterial.uniforms.uTime.value = t + seed;
    haloMaterial.uniforms.uTime.value = t + seed;

    if (glyphRef.current) {
      glyphRef.current.quaternion.copy(state.camera.quaternion);
    }
  });

  return (
    <group ref={group} position={position}>
      {/* Outer halo bloom — soft fresnel halo on backside */}
      <mesh material={haloMaterial}>
        <sphereGeometry args={[1.18, 48, 48]} />
      </mesh>

      {/* Volumetric glow body */}
      <mesh material={glowMaterial}>
        <sphereGeometry args={[1, 64, 64]} />
      </mesh>

      {/* Tiny held core — only renders for Solea-mode orbs */}
      {soleaMode ? (
        <mesh material={coreMaterial}>
          <sphereGeometry args={[0.38, 32, 32]} />
        </mesh>
      ) : null}

      {glyphUrl ? (
        <Glyph
          ref={glyphRef}
          url={glyphUrl}
          tint={glyphTint}
          size={glyphSize}
          soleaMode={soleaMode}
        />
      ) : null}
    </group>
  );
}

const Glyph = forwardRef<
  THREE.Group,
  { url: string; tint: string; size: number; soleaMode: boolean }
>(function GlyphInner({ url, tint, size, soleaMode }, ref) {
  const tex = useLoader(THREE.TextureLoader, url);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [tex]);
  return (
    <group ref={ref}>
      {/* outer faint glow halo around sigil */}
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[size * 1.4, size * 1.4]} />
        <meshBasicMaterial
          map={tex}
          color={tint}
          transparent
          opacity={soleaMode ? 0.22 : 0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* soft sigil — floating inside the orb, faint glow */}
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial
          map={tex}
          color={tint}
          transparent
          opacity={soleaMode ? 0.46 : 0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
});
