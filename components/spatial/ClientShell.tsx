'use client';

import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';

// v0.13 — Homepage owns its own world via app/page.tsx. The v0.12 chrome
// below is ONLY mounted on non-isolated, non-homepage routes. Critical:
// every import here is dynamic + ssr:false so module-level side-effects
// (e.g. useGLTF.preload, GLB fetches, video preloads) do NOT fire when
// rendering the gated homepage. Static imports caused 404 storms because
// drei's useGLTF.preload runs on module load, regardless of render.
const PersistentWorld = dynamic(
  () => import('./PersistentWorld').then((m) => m.PersistentWorld),
  { ssr: false }
);
const SpatialHUD = dynamic(
  () => import('./SpatialHUD').then((m) => m.SpatialHUD),
  { ssr: false }
);
const Header = dynamic(
  () => import('@/components/layout/Header').then((m) => m.Header),
  { ssr: false }
);
const Footer = dynamic(
  () => import('@/components/layout/Footer').then((m) => m.Footer),
  { ssr: false }
);
const PersistentOrbCursor = dynamic(
  () => import('@/components/three/PersistentOrbCursor').then((m) => m.PersistentOrbCursor),
  { ssr: false }
);
const ThemeToggleButton = dynamic(
  () => import('@/components/ui/ThemeToggleButton').then((m) => m.ThemeToggleButton),
  { ssr: false }
);
const SectionBackdropVideo = dynamic(
  () => import('./SectionBackdropVideo').then((m) => m.SectionBackdropVideo),
  { ssr: false }
);
const SanctuaryDescent = dynamic(
  () => import('./SanctuaryDescent').then((m) => m.SanctuaryDescent),
  { ssr: false }
);

/**
 * Client shell that conditionally hides every persistent overlay /
 * 3D world chrome on routes that need an isolated viewport (e.g.
 * /calibration and the homepage `/` which owns its own world).
 */
export function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  // Treat homepage as isolated whether served from '/' or from '/index.html'
  // (static export served via S3/proxy resolves to /index.html on direct hit).
  const normalized = pathname.replace(/\/index\.html?$/i, '/').replace(/\/$/, '') || '/';
  const isIsolated = normalized.startsWith('/calibration') || normalized === '/';

  if (isIsolated) {
    return <main id="main" className="relative z-10">{children}</main>;
  }

  return (
    <>
      <PersistentWorld />
      <SpatialHUD />
      <Header />
      <ThemeToggleButton />
      <SectionBackdropVideo targetHash="markets" src="video/ecosystem-network.mp4" peakOpacity={0.28} />
      <SectionBackdropVideo targetHash="campus" src="video/ecosystem-network.mp4" peakOpacity={0.40} />
      <main id="main" className="relative z-10">{children}</main>
      <Footer />
      <PersistentOrbCursor />
      <SanctuaryDescent />
    </>
  );
}
