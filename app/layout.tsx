import './globals.css';
import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { ThemeProvider } from '@/lib/theme-context';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { HeaderNavV17 } from '@/components/v17/hud/HeaderNavV17';
import { NotWorldRoute } from '@/components/layout/ChromeGate';

// v0.26 — GlobalNav (old dark-navy menu), AnnouncementBar (stale Phase 0
// bar), and GlobalFooter all retired site-wide. HeaderNavV17 — the same
// menu /standard and /whitepaper already use — is now the one menu
// everywhere, mounted here inside NotWorldRoute so it's automatically
// suppressed on /, /world, /standard, /whitepaper (those either don't
// need it or already mount their own copy, so this avoids a duplicate
// header). The separate flat destination pages GlobalFooter used to link
// to are gone, so there's no longer a route where the footer would render.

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
              <HeaderNavV17 context="flat" />
            </NotWorldRoute>
            <main id="main" className="relative z-10">{children}</main>
          </LenisProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
