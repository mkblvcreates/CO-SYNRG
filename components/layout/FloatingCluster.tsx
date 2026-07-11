'use client';

import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { VoiceOrbLink } from '@/components/ui/VoiceOrbLink';

export function FloatingCluster() {
  return (
    <div
      className="fixed bottom-5 right-5 z-[800] flex items-center gap-2"
      aria-label="Site controls"
    >
      <ThemeToggle />
      <LanguageSelector />
      <VoiceOrbLink />
    </div>
  );
}
