/**
 * COHESION SYNERGY v0.16 — SceneEnvironment
 *
 * Sky-dome, fog, sun. Establishes the underwater-firmament feel
 * without reading like a literal ocean.
 */
'use client';
import { useMemo } from 'react';
import * as THREE from 'three';

export function SceneEnvironment() {
  const skyGeo = useMemo(() => new THREE.SphereGeometry(120, 32, 16), []);
  const skyMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: new THREE.Color('#06151c') },
        uMid: { value: new THREE.Color('#0e2a30') },
        uBot: { value: new THREE.Color('#1a4a52') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vPos;
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBot;
        void main() {
          float h = normalize(vPos).y;
          vec3 c1 = mix(uBot, uMid, smoothstep(-0.3, 0.2, h));
          vec3 c2 = mix(c1, uTop, smoothstep(0.2, 0.8, h));
          gl_FragColor = vec4(c2, 1.0);
        }
      `,
    });
  }, []);

  return (
    <>
      <mesh geometry={skyGeo} material={skyMat} />
      <fog attach="fog" args={['#0a2026', 8, 60]} />
      <ambientLight intensity={0.35} color={'#9bbcc4'} />
      <directionalLight
        position={[6, 14, 4]}
        intensity={1.1}
        color={'#e9d9b6'}
        castShadow={false}
      />
      <pointLight position={[0, 1.6, 0]} intensity={0.6} color={'#7fb3aa'} distance={20} />
    </>
  );
}
