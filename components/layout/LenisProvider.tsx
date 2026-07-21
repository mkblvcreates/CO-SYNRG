'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { setLenisInstance } from '@/lib/v17/lenisInstance';

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWorld = pathname === '/world' || pathname?.startsWith('/world/');
  useEffect(() => {
    // /world owns its own Lenis instance inside ScrollClock
    if (isWorld) return;
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
    });
    setLenisInstance(lenis);
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      setLenisInstance(null);
      lenis.destroy();
    };
  }, [isWorld]);
  return <>{children}</>;
}
