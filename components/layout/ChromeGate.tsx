/**
 * COHESION SYNERGY v0.16 — ChromeGate
 *
 * Suppresses global flat-site chrome (AnnouncementBar, GlobalNav,
 * HoloCoMark3D, GlobalFooter, LenisProvider) on the /world route.
 * Flat routes (/, /ecosystem, /whitepaper, ...) keep their existing
 * chrome unchanged.
 */
'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function useIsWorldRoute() {
  const pathname = usePathname();
  // Initialize from window.location to guard against null pathname during static export hydration
  const [resolved, setResolved] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return window.location.pathname;
    return pathname;
  });
  useEffect(() => {
    if (pathname) setResolved(pathname);
    else if (typeof window !== 'undefined') setResolved(window.location.pathname);
  }, [pathname]);
  const p = resolved || pathname || '';
  // Match /world, /world/, /world.html, and proxied paths ending in /world.html
  return (
    p === '/world' ||
    p === '/world.html' ||
    p.startsWith('/world/') ||
    p.endsWith('/world.html') ||
    p.endsWith('/world')
  );
}

/** True on the v0.17 deck home (`/` or `/index.html` or proxied `/`). */
export function useIsDeckHome() {
  const pathname = usePathname();
  const [resolved, setResolved] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return window.location.pathname;
    return pathname;
  });
  useEffect(() => {
    if (pathname) setResolved(pathname);
    else if (typeof window !== 'undefined') setResolved(window.location.pathname);
  }, [pathname]);
  const p = resolved || pathname || '';
  return (
    p === '/' ||
    p === '/index.html' ||
    p === '' ||
    p.endsWith('/index.html')
  );
}

/** True on /standard — the Living Veil standard experience owns its chrome. */
export function useIsStandardRoute() {
  const pathname = usePathname();
  const [resolved, setResolved] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return window.location.pathname;
    return pathname;
  });
  useEffect(() => {
    if (pathname) setResolved(pathname);
    else if (typeof window !== 'undefined') setResolved(window.location.pathname);
  }, [pathname]);
  const p = resolved || pathname || '';
  return (
    p === '/standard' ||
    p === '/standard.html' ||
    p.startsWith('/standard/') ||
    p.endsWith('/standard.html') ||
    p.endsWith('/standard')
  );
}

/**
 * v0.20 — Suppresses legacy flat chrome on /world, the EntryGate landing (/),
 * AND /standard (which mounts its own HeaderNavV17 over the Living Veil).
 * Inner flat routes (/whitepaper, /ecosystem/*, /partnership, ...) keep
 * their existing chrome.
 */
export function NotWorldRoute({ children }: { children: React.ReactNode }) {
  const isWorld = useIsWorldRoute();
  const isDeck = useIsDeckHome();
  const isStandard = useIsStandardRoute();
  if (isWorld || isDeck || isStandard) return null;
  return <>{children}</>;
}

export function WorldRouteOnly({ children }: { children: React.ReactNode }) {
  const isWorld = useIsWorldRoute();
  if (!isWorld) return null;
  return <>{children}</>;
}
