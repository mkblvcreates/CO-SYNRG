'use client';

import { usePathname } from 'next/navigation';
import { SanctuaryDescent } from './SanctuaryDescent';

/**
 * Mounts the SanctuaryDescent loader everywhere EXCEPT calibration / debug
 * pages where we need an unobstructed view of the candidate scenes.
 */
export function ConditionalSanctuaryDescent() {
  const pathname = usePathname() ?? '';
  if (pathname.startsWith('/calibration')) return null;
  return <SanctuaryDescent />;
}
