'use client';

import { AppLink as Link } from '@/lib/app-link';
import { CoMarkSvg } from '@/components/ui/CoMarkSvg';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const ECOSYSTEM_LINKS = [
  { label: 'COHESION Synergy Hubs', href: '/ecosystem/synergy-hubs' },
  { label: 'CO-LABS© SYNRG© R&D Tech', href: '/ecosystem/colabs-synrg-tech' },
  { label: 'Synergy Living + Collaborative AI', href: '/ecosystem/synergy-living' },
  { label: 'COHESION Wellness', href: '/ecosystem/cohesion-wellness' },
  { label: 'FACE Market©', href: '/ecosystem/face-market' },
  { label: 'Synergy Pods — Initializing', href: '/ecosystem/synergy-pods' },
];

const MAIN_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Deployable Markets', href: '/deployable-markets' },
  { label: 'Community Asset Map', href: '/community-asset-map' },
  { label: 'Landbank + Relief', href: '/landbank-relief-directory' },
  { label: 'Whitepaper', href: '/whitepaper' },
  { label: 'Partnership', href: '/partnership' },
  { label: 'Investor Portal', href: '/investor-portal' },
  { label: 'The Council', href: '/the-council' },
  { label: 'Field Notes', href: '/field-notes' },
  { label: 'Join', href: '/join' },
];

/**
 * MobileDrawer — full-height slide-from-right navigation drawer.
 * State is controlled by GlobalNav via props. No localStorage.
 */
export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="md:hidden"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(5, 10, 20, 0.70)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      />

      {/* Drawer panel */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '86%',
          maxWidth: 360,
          padding: '20px 20px 40px',
          overflowY: 'auto',
          background: 'rgba(8, 14, 26, 0.96)',
          borderLeft: '1px solid rgba(255,255,255,0.10)',
          color: '#FFF',
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 28,
          }}
        >
          <Link
            href="/"
            onClick={onClose}
            aria-label="COHESION SYNERGY home"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: '#FFF',
            }}
          >
            <CoMarkSvg height={26} />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: 999,
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.85)',
              fontSize: 20,
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {/* Main links */}
        <nav aria-label="Main navigation">
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {MAIN_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  style={{
                    display: 'block',
                    padding: '10px 0',
                    fontSize: 16,
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.92)',
                    textDecoration: 'none',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
                  }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Ecosystem section */}
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.45)',
              marginBottom: 12,
              fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
            }}
          >
            Ecosystem
          </div>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {ECOSYSTEM_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  style={{
                    display: 'block',
                    padding: '8px 0 8px 14px',
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'rgba(255,255,255,0.78)',
                    textDecoration: 'none',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    fontFamily: '"Helvetica Neue", Helvetica, Inter, system-ui, sans-serif',
                  }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
