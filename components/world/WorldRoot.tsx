'use client';

/**
 * WorldRoot — orchestrator for the dual-canvas render strategy.
 *
 *   mode = 'detecting'  → render a minimal solid backdrop while probe runs
 *   mode = 'dual'       → AtmosphereCanvasWebGPU + ContentCanvasWebGL2
 *   mode = 'webgl2'     → ContentCanvasWebGL2 only (single-canvas fallback,
 *                         atmosphere rendered inline within the same canvas)
 */

import { useRenderMode, RenderModeProvider } from './RenderModeContext';
import { SharedCameraProvider } from './SharedCameraContext';
import { WorldCanvas } from './WorldCanvas';
import dynamic from 'next/dynamic';

// Dynamic import — `three/webgpu` is a heavy module; we only pay the cost
// when the user actually has WebGPU.
const AtmosphereCanvasWebGPU = dynamic(
  () => import('./AtmosphereCanvasWebGPU').then((m) => m.AtmosphereCanvasWebGPU),
  { ssr: false }
);

function WorldRootInner() {
  const { mode } = useRenderMode();

  if (mode === 'detecting') {
    // Solid abyss color until detection resolves. Avoids flash of nothing.
    return (
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          background: '#02141e',
          pointerEvents: 'none',
        }}
      />
    );
  }

  if (mode === 'dual') {
    return (
      <>
        <AtmosphereCanvasWebGPU />
        <WorldCanvas transparent />
      </>
    );
  }

  // Single-canvas fallback — WorldCanvas paints its own atmosphere
  return <WorldCanvas transparent={false} />;
}

export function WorldRoot() {
  return (
    <RenderModeProvider>
      <SharedCameraProvider>
        <WorldRootInner />
      </SharedCameraProvider>
    </RenderModeProvider>
  );
}
