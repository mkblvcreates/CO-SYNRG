'use client';

/**
 * LivingVeilCanvas — React port of the v5 Living Veil specimen-cursor field.
 *
 * The page surface is a #B3B2DA light veil. Wherever attention lands, the
 * veil dissolves — a soft aperture with mass, no rim, no instrument —
 * revealing a flowing state board beneath: #1E1E1E substrate carrying a
 * registration field whose nodes shimmer with a slow flow field and blink
 * live telemetry blue (#0333FF).
 *
 * Press: an activation front lights the board and the aperture deepens.
 * Release: a traveling light wave of extra dissolution.
 *
 * Runs on WebGL1 — this IS the standard/fallback layer, so it must work on
 * devices without WebGL2. If even WebGL1 is missing the canvas hides and the
 * body's lavender background is the graceful fallback.
 *
 * Respects prefers-reduced-motion (single static frame, no animation loop).
 */

import { useEffect, useRef } from 'react';

const VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';

const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uDPR;
uniform float uTime;
uniform vec2  uLens;
uniform float uR;
uniform float uPress;
uniform float uAct;
uniform vec2  uVel;
uniform float uStretch;
uniform float uScroll;
uniform vec3  uHot;
uniform vec4  uWaves[4];

const vec3 VEIL = vec3(0.70196, 0.69804, 0.85490);
const vec3 SUB  = vec3(0.11765, 0.11765, 0.11765);
const vec3 DOTB = vec3(0.16863, 0.16863, 0.16863);
const vec3 SHIM = vec3(0.60000, 0.60000, 0.66000);
const vec3 BLUE = vec3(0.01176, 0.20000, 1.00000);
const float CELL = 13.0;
const float DOTR = 1.9;
const float AA   = 0.75;

float hash21(vec2 c){
  return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453123);
}
float vnoise(vec2 x){
  vec2 i = floor(x), f = fract(x);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 board(vec2 p){
  vec2 q = p;
  q.y += uScroll * 0.12;
  vec2 cid = floor(q / CELL);
  vec2 cc  = (cid + 0.5) * CELL;
  float d  = length(q - cc);
  float flow = vnoise(cid * 0.33 + vec2(uTime * 0.045, uTime * 0.028));
  vec3 dotCol = mix(DOTB, SHIM, flow * flow * 0.55);
  float h1 = hash21(cid + 7.3);
  float sel = step(0.93, h1);
  float ph = fract(hash21(cid) * 9.1 + uTime * 0.05);
  float lp = smoothstep(0.12, 0.0, abs(ph - 0.5)) * sel;
  dotCol = mix(dotCol, BLUE, lp * 0.85);
  vec2 ccScreen = cc - vec2(0.0, uScroll * 0.12);
  float rad = distance(ccScreen, uLens) / max(uR, 1.0);
  float thr = hash21(cid) * 0.55 + rad * 0.45;
  float on  = smoothstep(thr, thr + 0.18, uAct);
  dotCol = mix(dotCol, uHot, on);
  float dr = DOTR * (1.0 + on * 0.25);
  float m  = smoothstep(dr + AA, dr - AA, d);
  return mix(SUB, dotCol, m);
}

float aperture(vec2 p){
  vec2 d = p - uLens;
  // atan(y, x) is UNDEFINED per the GLSL spec when both args are 0, which
  // is exactly the resting state at load (velocity 0,0). Desktop GPUs
  // tend to return 0, but mobile GPUs commonly return NaN — and that NaN
  // propagates through the rotation into the whole aperture, rendering
  // the screen black until the first pointer move gives velocity a
  // non-zero value. Guard the degenerate case: with no velocity there is
  // no direction to stretch along, so the rotation is simply identity.
  float vlen = dot(uVel, uVel);
  float va = vlen > 1e-8 ? atan(uVel.y, uVel.x) : 0.0;
  float cs = cos(va), sn = sin(va);
  vec2 dr = vec2(cs * d.x + sn * d.y, -sn * d.x + cs * d.y);
  dr.x += uStretch * uR * 0.35;
  dr.x /= (1.0 + uStretch * 1.3);
  float sig = uR * (0.72 + uPress * 0.10);
  float a = exp(-dot(dr, dr) / (2.0 * sig * sig)) * (0.92 + uPress * 0.25);
  for (int i = 0; i < 4; i++){
    vec4 w = uWaves[i];
    if (w.w > 0.001){
      float age = uTime - w.z;
      if (age > 0.0 && age < 1.25){
        float life = 1.0 - age / 1.25;
        float g = exp(-pow(distance(p, w.xy) - age * 720.0, 2.0) / 2312.0);
        a += g * w.w * life * life * 0.5;
      }
    }
  }
  return clamp(a, 0.0, 1.0);
}

void main(){
  vec2 p = gl_FragCoord.xy / uDPR;
  float A = aperture(p);
  A = smoothstep(0.04, 0.98, A);
  vec3 col = mix(VEIL, board(p), A);
  float pen = smoothstep(0.02, 0.18, A) * (1.0 - smoothstep(0.18, 0.60, A));
  col *= 1.0 - pen * 0.05;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function LivingVeilCanvas({
  style,
}: {
  style?: React.CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // alpha:true so the drawing buffer starts TRANSPARENT rather than
    // opaque black. With alpha:false the buffer paints solid black over
    // the canvas's own `background: #B3B2DA` fallback until the first
    // frame lands — invisible on desktop (~16ms) but a long, obvious
    // black flash on mobile, where shader compile + GPU init are slower
    // and iOS can throttle rAF until the page is composited/touched.
    // The shader still writes alpha 1.0, so drawn output is unchanged.
    const gl = (canvas.getContext('webgl', {
      antialias: false,
      alpha: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    }) || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (!gl) {
      console.error('[veil] no gl context');
      canvas.style.display = 'none';
      return;
    }

    function compile(type: number, src: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
        throw new Error(String(gl!.getShaderInfoLog(s)));
      }
      return s;
    }

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(String(gl.getProgramInfoLog(prog)));
      }
    } catch (err) {
      console.error('[veil]', err);
      canvas.style.display = 'none';
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U: Record<string, WebGLUniformLocation | null> = {};
    ['uRes', 'uDPR', 'uTime', 'uLens', 'uR', 'uPress', 'uAct', 'uVel', 'uStretch', 'uScroll', 'uHot', 'uWaves'].forEach(
      (n) => (U[n] = gl.getUniformLocation(prog, n))
    );

    let DPR = 1,
      W = 0,
      H = 0;
    const reduce =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

    const lens = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: 96, vr: 0, r0: 96, press: 0, pressT: 0, act: 0 };
    const K = 130, C = 14, RK = 200, RC = 20;
    let svx = 0, svy = 0, stretch = 0;
    let pressed = false;
    let pending: { x: number; y: number; t: number } | null = null;
    const waves = new Float32Array(16);
    let waveIdx = 0;
    const hot = [3, 51, 255];
    const hotT = [3, 51, 255];
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;
    const toGL = (e: { clientX: number; clientY: number }) => ({ x: e.clientX, y: H - e.clientY });

    function size() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas!.width = Math.round(W * DPR);
      canvas!.height = Math.round(H * DPR);
      canvas!.style.width = W + 'px';
      canvas!.style.height = H + 'px';
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      lens.r0 = Math.max(64, Math.min(112, Math.min(W, H) * 0.125));
      gl!.uniform2f(U.uRes, W, H);
      gl!.uniform1f(U.uDPR, DPR);
    }

    const onMove = (e: PointerEvent) => {
      const p = toGL(e);
      lens.tx = p.x;
      lens.ty = p.y;
      if (pending && Math.abs(e.clientX - pending.x) + Math.abs(e.clientY - pending.y) > 12) pending = null;
    };
    const onDown = (e: PointerEvent) => {
      const p = toGL(e);
      lens.tx = p.x;
      lens.ty = p.y;
      if (coarse) pending = { x: e.clientX, y: e.clientY, t: performance.now() };
      else {
        pressed = true;
        lens.pressT = 1;
      }
    };
    function spawnWave(x: number, y: number, a: number) {
      waves[waveIdx * 4 + 0] = x;
      waves[waveIdx * 4 + 1] = y;
      waves[waveIdx * 4 + 2] = now();
      waves[waveIdx * 4 + 3] = a;
      waveIdx = (waveIdx + 1) % 4;
    }
    function release(gx?: number, gy?: number) {
      const a = pressed ? 0.45 + lens.act * 0.55 : 0.45;
      pressed = false;
      lens.pressT = 0;
      pending = null;
      spawnWave(gx != null ? gx : lens.x, gy != null ? gy : lens.y, a);
    }
    const onUp = (e: PointerEvent) => {
      const p = toGL(e);
      release(p.x, p.y);
    };
    const onCancel = () => {
      pressed = false;
      lens.pressT = 0;
      pending = null;
    };
    // Resting position of the lens. On a fine pointer the aperture tracks
    // the cursor, so its rest spot barely matters. On touch there is no
    // hover — it just sits wherever it was parked, and the dark board it
    // reveals sat mid-viewport, directly behind the hero subhead, making
    // dark copy unreadable. Park it low instead (a glow rising from the
    // bottom edge), clear of the copy; touch still moves it anywhere.
    const restX = () => W * 0.5;
    const restY = () => (coarse ? H * 0.08 : H * 0.55);

    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        lens.tx = restX();
        lens.ty = restY();
        if (pressed) release();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onCancel, { passive: true });
    document.addEventListener('pointerout', onOut, { passive: true });

    let last = performance.now();
    let running = true;
    let raf = 0;

    function draw() {
      gl!.uniform1f(U.uTime, now());
      gl!.uniform2f(U.uLens, lens.x, lens.y);
      gl!.uniform1f(U.uR, lens.r);
      gl!.uniform1f(U.uPress, lens.press);
      gl!.uniform1f(U.uAct, lens.act);
      gl!.uniform2f(U.uVel, svx, svy);
      gl!.uniform1f(U.uStretch, stretch);
      gl!.uniform1f(U.uScroll, window.scrollY || 0);
      gl!.uniform3f(U.uHot, hot[0] / 255, hot[1] / 255, hot[2] / 255);
      gl!.uniform4fv(U.uWaves, waves);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function step() {
      if (!running) return;
      const t = performance.now();
      const dt = Math.min((t - last) / 1000, 0.033);
      last = t;

      if (pending && t - pending.t > 220) {
        pressed = true;
        lens.pressT = 1;
        pending = null;
      }

      lens.vx += ((lens.tx - lens.x) * K - lens.vx * C) * dt;
      lens.vy += ((lens.ty - lens.y) * K - lens.vy * C) * dt;
      lens.x += lens.vx * dt;
      lens.y += lens.vy * dt;

      const s = 1 - Math.exp(-dt * 10);
      svx += (lens.vx - svx) * s;
      svy += (lens.vy - svy) * s;
      const speed = Math.sqrt(svx * svx + svy * svy);
      stretch += (Math.min(speed / 2600, 1) - stretch) * s;

      lens.press += (lens.pressT - lens.press) * Math.min(1, dt * 14);
      if (pressed) lens.act = Math.min(1, lens.act + dt * 1.7);
      else lens.act = Math.max(0, lens.act - dt * 2.2);

      const idle = speed < 24 && !pressed ? 1 : 0;
      const breath = 1 + 0.012 * Math.sin(now() * 1.35) * idle;
      const rT = lens.r0 * breath * (1 + lens.press * 0.06);
      lens.vr += ((rT - lens.r) * RK - lens.vr * RC) * dt;
      lens.r += lens.vr * dt;

      draw();
      raf = requestAnimationFrame(step);
    }

    const onVis = () => {
      running = !document.hidden;
      if (running && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', size, { passive: true });

    size();
    lens.x = lens.tx = restX();
    lens.y = lens.ty = restY();

    // Paint one composed frame SYNCHRONOUSLY before handing off to rAF.
    // Waiting for the first animation frame leaves the canvas unpainted
    // for however long the GPU takes to get going — the source of the
    // mobile black flash. Starting at the resting radius means that first
    // frame is already the correct veil + centered aperture.
    lens.r = lens.r0;
    draw();

    if (!reduce) {
      raf = requestAnimationFrame(step);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      document.removeEventListener('pointerout', onOut);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', size);
      // Deferred rather than immediate: React StrictMode's dev-only
      // mount→cleanup→mount can re-run this effect synchronously on the
      // same canvas element. Losing the context immediately here races
      // the remount's getContext() call and can hand back a context stuck
      // mid-teardown (shader compiles then silently fail with a null info
      // log). A short delay lets a StrictMode remount reuse the still-live
      // context; a genuine unmount still frees it shortly after.
      setTimeout(() => gl.getExtension('WEBGL_lose_context')?.loseContext(), 50);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        display: 'block',
        background: '#B3B2DA',
        ...style,
      }}
    />
  );
}
