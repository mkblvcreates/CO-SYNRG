import { CoMarkSvg } from '@/components/ui/CoMarkSvg';
import { FOOTER_ECOSYSTEM, FOOTER_PLATFORM, FOOTER_COMPANY } from '@/lib/nav';

export function Footer() {
  return (
    <footer
      className="relative mt-16 pt-16 pb-12 px-4 md:px-8 z-10"
      style={{
        borderTop: '1px solid rgba(255,255,255,0.10)',
        background: 'rgba(6,11,20,0.55)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        color: 'rgba(255,255,255,0.85)',
      }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <CoMarkSvg height={22} />
            <span style={{ fontWeight: 900, letterSpacing: '-0.02em' }}>SYNERG</span>
          </div>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.70)', maxWidth: 280 }}>
            COHESION SYNERGY · Wellness + Civic Cohesion. The integrated platform for WEL + COHESION —
            regenerative civic infrastructure for New Urban markets.
          </p>
        </div>
        <FooterCol label="Ecosystem" items={FOOTER_ECOSYSTEM} />
        <FooterCol label="Platform" items={FOOTER_PLATFORM} />
        <FooterCol label="Company" items={FOOTER_COMPANY} />
      </div>
      <div
        className="max-w-7xl mx-auto mt-12 pt-6 flex flex-col md:flex-row justify-between gap-3"
        style={{ fontSize: 12, color: 'rgba(255,255,255,0.60)', borderTop: '1px solid rgba(255,255,255,0.08)' }}
      >
        <p>© COHESION + WEL + COHESION. Concept preview — subject to definitive agreements.</p>
        <p>IMMERSED + EMERGED · EMERGE TOGETHER</p>
      </div>
    </footer>
  );
}

function FooterCol({ label, items }: { label: string; items: { label: string; href: string }[] }) {
  return (
    <div>
      <div className="eyebrow mb-3" style={{ color: 'rgba(255,255,255,0.70)' }}>{label}</div>
      <ul className="flex flex-col gap-2">
        {items.map((it) => (
          <li key={it.href + it.label}>
            <a href={it.href} className="hover:underline" style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)' }}>
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
