import './globals.css';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/lib/theme-context';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { GlobalNav } from '@/components/layout/GlobalNav';
import { GlobalFooter } from '@/components/layout/GlobalFooter';
import { NotWorldRoute } from '@/components/layout/ChromeGate';

// v0.20 — HoloCoMark3D (3D half-orb header mark) RETIRED site-wide.
// The 2D co-mark.svg carries all chrome. No R3F canvas mounts in the header.

export const metadata: Metadata = {
  title: 'COHESION SYNERGY — Wellness + Civic Cohesion',
  description:
    'COHESION SYNERGY is the integrated platform for WEL + COHESION: regenerative civic infrastructure connecting Synergy Hubs, WEL Stations, CO-LABS® R&D, SYNRG® civic technology, COHESION Wellness, FACE Market®, Synergy Living, community asset mapping, and capital alignment.',
  metadataBase: new URL('https://cohzn.com'),
  openGraph: {
    title: 'COHESION SYNERGY — Wellness + Civic Cohesion',
    description:
      'A global hub uniting innovators, creators, investors, institutions, and civic partners. Regenerative wellness and civic infrastructure for the next chapter.',
    type: 'website',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F4F2EE' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0D10' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body>
        <ThemeProvider>
          <LenisProvider>
            {/* Flat-site chrome — suppressed on /world per v0.16 */}
            <NotWorldRoute>
              <AnnouncementBar />
              <GlobalNav />
            </NotWorldRoute>
            <main id="main" className="relative z-10">{children}</main>
            <NotWorldRoute>
              <GlobalFooter />
            </NotWorldRoute>
          </LenisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
