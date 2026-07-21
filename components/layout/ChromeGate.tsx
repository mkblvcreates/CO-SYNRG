/**
 * COHESION SYNERGY v0.26 — ChromeGate
 *
 * Suppresses global flat-site chrome (HeaderNavV17) on /, /world,
 * /standard, /whitepaper — the only routes that exist now that the
 * separate flat destination pages have been retired.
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

/** True on /standard or /whitepaper — both render StandardExperience, which
 * owns its own chrome (HeaderNavV17 over the Living Veil). */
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
  const matchesRoute = (route: string) =>
    p === route ||
    p === `${route}.html` ||
    p.startsWith(`${route}/`) ||
    p.endsWith(`${route}.html`) ||
    p.endsWith(route);
  return matchesRoute('/standard') || matchesRoute('/whitepaper');
}

/**
 * v0.23 — Suppresses legacy flat chrome on /world, the EntryGate landing (/),
 * /standard, AND /whitepaper (the latter two both render StandardExperience,
 * which mounts its own HeaderNavV17 over the Living Veil). Inner flat routes
 * (/ecosystem/*, /partnership, ...) keep their existing chrome.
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
