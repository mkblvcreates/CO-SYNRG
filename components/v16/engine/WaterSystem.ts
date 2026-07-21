/**
 * COHESION SYNERGY v0.16 — WaterSystem (WebGL2 heightfield, proof-of-life)
 *
 * Vanilla Three.js engine module owned by R3F. Maintains:
 *  - Two ping-pong RenderTargets (RGBA half-float) holding heightfield state
 *  - A drop/ripple injection pass
 *  - A propagation pass (wave equation with damping)
 *  - A normal-derivation pass (sobel from heightfield)
 *  - Exposes textures consumable by the surface ShaderMaterial
 *
 * Designed so a WaterSystemTSL sibling can replace this cleanly later
 * without changing the R3F mount API.
 */
import * as THREE from 'three';

export type WaterQualityKey = 'flat' | 'sim_128' | 'sim_256' | 'sim_512_tsl';

const QUALITY_RES: Record<WaterQualityKey, number> = {
  flat: 0,
  sim_128: 128,
  sim_256: 256,
  sim_512_tsl: 256, // until TSL lane lands, treat as 256 on WebGL2
};

// Heightfield propagation: standard discrete wave equation
const PROPAGATE_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uPrev;
  uniform sampler2D uCurr;
  uniform vec2  uTexel;
  uniform float uDamping;
  varying vec2 vUv;
  void main() {
    float c  = texture2D(uCurr, vUv).r;
    float l  = texture2D(uCurr, vUv + vec2(-uTexel.x, 0.0)).r;
    float r  = texture2D(uCurr, vUv + vec2( uTexel.x, 0.0)).r;
    float u  = texture2D(uCurr, vUv + vec2(0.0,  uTexel.y)).r;
    float d  = texture2D(uCurr, vUv + vec2(0.0, -uTexel.y)).r;
    float p  = texture2D(uPrev, vUv).r;
    float next = (l + r + u + d) * 0.5 - p;
    next *= uDamping;
    gl_FragColor = vec4(next, 0.0, 0.0, 1.0);
  }
`;

// Inject drops (impulses) into the height buffer
const DROP_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uSrc;
  uniform vec2  uCenter;
  uniform float uRadius;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float h = texture2D(uSrc, vUv).r;
    float d = distance(vUv, uCenter);
    float k = smoothstep(uRadius, 0.0, d);
    gl_FragColor = vec4(h + k * uStrength, 0.0, 0.0, 1.0);
  }
`;

// Normal derivation from heightfield (central difference)
const NORMAL_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uHeight;
  uniform vec2  uTexel;
  uniform float uAmp;
  varying vec2 vUv;
  void main() {
    float hL = texture2D(uHeight, vUv + vec2(-uTexel.x, 0.0)).r;
    float hR = texture2D(uHeight, vUv + vec2( uTexel.x, 0.0)).r;
    float hD = texture2D(uHeight, vUv + vec2(0.0, -uTexel.y)).r;
    float hU = texture2D(uHeight, vUv + vec2(0.0,  uTexel.y)).r;
    vec3 n = normalize(vec3((hL - hR) * uAmp, (hD - hU) * uAmp, 2.0));
    gl_FragColor = vec4(n * 0.5 + 0.5, 1.0);
  }
`;

const FS_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function makeRT(res: number) {
  return new THREE.WebGLRenderTarget(res, res, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

export class WaterSystem {
  res: number;
  quality: WaterQualityKey;
  prev: THREE.WebGLRenderTarget;
  curr: THREE.WebGLRenderTarget;
  next: THREE.WebGLRenderTarget;
  normalRT: THREE.WebGLRenderTarget;
  private fsScene: THREE.Scene;
  private fsCamera: THREE.OrthographicCamera;
  private fsQuad: THREE.Mesh;
  private matPropagate: THREE.ShaderMaterial;
  private matDrop: THREE.ShaderMaterial;
  private matNormal: THREE.ShaderMaterial;
  private accumulator = 0;
  private fixedDt = 1 / 60;
  private damping: number;
  private amp = 18.0;
  disposed = false;

  /**
   * @param damping Wave-equation energy retention per fixed step (0..1).
   *   Higher = ripples travel farther and last longer before dying out —
   *   real simulated motion reaching toward the horizon, not a shader
   *   trick. Default 0.996 matches the original calm /world tuning.
   */
  constructor(quality: WaterQualityKey = 'sim_256', damping = 0.996) {
    this.quality = quality;
    this.damping = damping;
    this.res = QUALITY_RES[quality] || 256;
    this.prev = makeRT(this.res);
    this.curr = makeRT(this.res);
    this.next = makeRT(this.res);
    this.normalRT = makeRT(this.res);

    this.fsScene = new THREE.Scene();
    this.fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geo = new THREE.PlaneGeometry(2, 2);

    this.matPropagate = new THREE.ShaderMaterial({
      vertexShader: FS_VERT,
      fragmentShader: PROPAGATE_FRAG,
      uniforms: {
        uPrev: { value: null },
        uCurr: { value: null },
        uTexel: { value: new THREE.Vector2(1 / this.res, 1 / this.res) },
        uDamping: { value: this.damping },
      },
    });
    this.matDrop = new THREE.ShaderMaterial({
      vertexShader: FS_VERT,
      fragmentShader: DROP_FRAG,
      uniforms: {
        uSrc: { value: null },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uRadius: { value: 0.04 },
        uStrength: { value: 0.6 },
      },
    });
    this.matNormal = new THREE.ShaderMaterial({
      vertexShader: FS_VERT,
      fragmentShader: NORMAL_FRAG,
      uniforms: {
        uHeight: { value: null },
        uTexel: { value: new THREE.Vector2(1 / this.res, 1 / this.res) },
        uAmp: { value: this.amp },
      },
    });

    this.fsQuad = new THREE.Mesh(geo, this.matPropagate);
    this.fsScene.add(this.fsQuad);
  }

  /** Inject a ripple at UV [0..1, 0..1]. */
  injectDrop(
    renderer: THREE.WebGLRenderer,
    uvX: number,
    uvY: number,
    radius = 0.04,
    strength = 0.6
  ) {
    if (this.quality === 'flat' || this.disposed) return;
    this.matDrop.uniforms.uSrc.value = this.curr.texture;
    this.matDrop.uniforms.uCenter.value.set(uvX, uvY);
    this.matDrop.uniforms.uRadius.value = radius;
    this.matDrop.uniforms.uStrength.value = strength;
    this.fsQuad.material = this.matDrop;
    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.next);
    renderer.render(this.fsScene, this.fsCamera);
    renderer.setRenderTarget(prevTarget);
    // swap curr <-> next so the injection is reflected in curr
    const tmp = this.curr;
    this.curr = this.next;
    this.next = tmp;
  }

  /** Advance the simulation. Call once per frame with dt seconds. */
  step(renderer: THREE.WebGLRenderer, dt: number) {
    if (this.quality === 'flat' || this.disposed) return;
    this.accumulator += Math.min(dt, 0.1);
    let steps = 0;
    while (this.accumulator >= this.fixedDt && steps < 4) {
      this.matPropagate.uniforms.uPrev.value = this.prev.texture;
      this.matPropagate.uniforms.uCurr.value = this.curr.texture;
      this.fsQuad.material = this.matPropagate;
      const prevTarget = renderer.getRenderTarget();
      renderer.setRenderTarget(this.next);
      renderer.render(this.fsScene, this.fsCamera);
      renderer.setRenderTarget(prevTarget);
      // rotate prev <- curr <- next
      const tmp = this.prev;
      this.prev = this.curr;
      this.curr = this.next;
      this.next = tmp;
      this.accumulator -= this.fixedDt;
      steps++;
    }
    // derive normals from current height
    this.matNormal.uniforms.uHeight.value = this.curr.texture;
    this.fsQuad.material = this.matNormal;
    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.normalRT);
    renderer.render(this.fsScene, this.fsCamera);
    renderer.setRenderTarget(prevTarget);
  }

  /** Heightfield texture for displacement sampling. */
  heightTexture(): THREE.Texture {
    return this.curr.texture;
  }

  /** Encoded normal texture (RGB = normal * 0.5 + 0.5). */
  normalTexture(): THREE.Texture {
    return this.normalRT.texture;
  }

  setQuality(q: WaterQualityKey) {
    if (q === this.quality) return;
    this.quality = q;
    const res = QUALITY_RES[q] || 256;
    if (res !== this.res) {
      this.prev.dispose();
      this.curr.dispose();
      this.next.dispose();
      this.normalRT.dispose();
      this.res = res;
      this.prev = makeRT(res);
      this.curr = makeRT(res);
      this.next = makeRT(res);
      this.normalRT = makeRT(res);
      this.matPropagate.uniforms.uTexel.value.set(1 / res, 1 / res);
      this.matNormal.uniforms.uTexel.value.set(1 / res, 1 / res);
    }
  }

  dispose() {
    this.disposed = true;
    this.prev.dispose();
    this.curr.dispose();
    this.next.dispose();
    this.normalRT.dispose();
    this.matPropagate.dispose();
    this.matDrop.dispose();
    this.matNormal.dispose();
    (this.fsQuad.geometry as THREE.BufferGeometry).dispose();
  }
}
