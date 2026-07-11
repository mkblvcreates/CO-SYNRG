'use client';

import { useState, useCallback } from 'react';
import { FrostedCard } from '@/components/ui/FrostedCard';

// In-memory only. NO storage. Reloads require re-entry by design.
const PASS = 'cohesion';

export function AdminGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim().toLowerCase() === PASS) {
      setUnlocked(true);
      setError(null);
    } else {
      setError('Access phrase not recognized. This portal is private and aligned-partner only.');
    }
  }, [value]);

  if (unlocked) {
    return <>{children}</>;
  }

  return (
    <section className="relative px-5 sm:px-8 pt-40 pb-24 min-h-[80vh] flex items-center">
      <div className="max-w-xl mx-auto w-full">
        <FrostedCard>
          <div className="eyebrow mb-3">PRIVATE / APPLICATION REQUIRED</div>
          <h1 className="text-[34px] sm:text-[40px] leading-[1.05] font-black mb-4 tracking-tight">
            Investor Portal access.
          </h1>
          <p className="text-[15px] mb-6" style={{ color: 'var(--mid)' }}>
            The COHESION Investor Portal is reserved for aligned family offices, impact investors,
            sponsors, and strategic partners. Enter the access phrase shared in your alignment
            briefing, or request access below.
          </p>
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="block">
              <span className="eyebrow mb-1 block">ACCESS PHRASE</span>
              <input
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border outline-none text-[15px]"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'rgba(127,127,127,0.30)',
                  color: 'var(--ink)',
                }}
                placeholder="Enter access phrase"
              />
            </label>
            {error && (
              <p className="text-[13px]" style={{ color: '#B332DA' }}>{error}</p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <button type="submit" className="btn-primary">Enter Portal</button>
              <a href="/#join" className="btn-ghost">Request Access</a>
            </div>
          </form>
        </FrostedCard>
        <p className="text-[12px] mt-6 leading-relaxed" style={{ color: 'var(--mid)' }}>
          This portal is for private informational review by aligned partners only. No content
          should be interpreted as a securities offering, investment advice, legal advice, or an
          assured outcome. All opportunities remain preliminary and subject to legal, financial,
          and municipal review.
        </p>
      </div>
    </section>
  );
}
