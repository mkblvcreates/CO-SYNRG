'use client';

/**
 * /whitepaper renders the same StandardExperience as /standard — the old
 * separate GlassCard-based whitepaper page used pre-retina-system styling
 * that didn't match the rest of the app and has been retired.
 */

import { StandardExperience } from '@/components/v17/StandardExperience';

export default function WhitepaperPage() {
  return <StandardExperience />;
}
