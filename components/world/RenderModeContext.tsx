'use client';

/**
 * RenderModeContext — capability detection for dual-canvas render strategy.
 *
 * Strategy:
 *   • Probe `navigator.gpu` + actual `requestAdapter()` (some browsers expose
 *     the API but adapter request fails)
 *   • Probe viewport — mobile or narrow viewports always force single-canvas
 *     WebGL2 mode for perf
 *   • Expose `mode` to any consumer via React context
 *
 * Mode values:
 *   • 'detecting'  — boot probe in flight; render minimal placeholder
 *   • 'dual'       — WebGPU atmosphere canvas + WebGL2 content canvas
 *   • 'webgl2'     — single WebGL2 canvas with upgraded shaders (fallback)
 *
 * NEVER uses localStorage / sessionStorage / cookies.
 */

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type RenderMode = 'detecting' | 'dual' | 'webgl2';

interface RenderModeContextValue {
  mode: RenderMode;
  webgpuSupported: boolean;
  isMobile: boolean;
}

const RenderModeContext = createContext<RenderModeContextValue>({
  mode: 'detecting',
  webgpuSupported: false,
  isMobile: false,
});

export function useRenderMode() {
  return useContext(RenderModeContext);
}

async function probeWebGPU(): Promise<boolean> {
  try {
    // @ts-ignore — navigator.gpu is not in older lib.dom.d.ts
    const gpu = typeof navigator !== 'undefined' ? navigator.gpu : undefined;
    if (!gpu) return false;
    const adapter = await gpu.requestAdapter();
    if (!adapter) return false;
    // Some browsers expose adapter but fail device request — probe device too
    try {
      const device = await adapter.requestDevice();
      device.destroy?.();
      return true;
    } catch {
      return false;
    }
  } catch {
    return false;
  }
}

export function RenderModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<RenderMode>('detecting');
  const [webgpuSupported, setWebgpuSupported] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const mobile = typeof window !== 'undefined' && window.innerWidth < 900;
    setIsMobile(mobile);

    (async () => {
      const gpu = await probeWebGPU();
      if (cancelled) return;
      setWebgpuSupported(gpu);
      // Dual canvas only on desktop with WebGPU available.
      // Mobile and narrow viewports always go WebGL2 single canvas.
      setMode(gpu && !mobile ? 'dual' : 'webgl2');
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <RenderModeContext.Provider value={{ mode, webgpuSupported, isMobile }}>
      {children}
    </RenderModeContext.Provider>
  );
}
