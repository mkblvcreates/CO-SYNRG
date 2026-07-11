'use client';

import { useState } from 'react';

const LANGS = [
  { code: 'EN', label: 'English', ready: true },
  { code: 'ES', label: 'Español — Coming soon', ready: false },
  { code: 'FR', label: 'Français — Coming soon', ready: false },
];

export function LanguageSelector({ size = 40 }: { size?: number }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('EN');
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="glass-tight rounded-full flex items-center justify-center"
        style={{ width: size, height: size, fontSize: 12, fontWeight: 600, letterSpacing: '0.08em' }}
        aria-haspopup
        aria-expanded={open}
        aria-label="Language selector"
      >
        {active}
      </button>
      {open && (
        <div
          className="absolute right-0 bottom-[calc(100%+8px)] glass p-2"
          style={{ width: 240 }}
          role="menu"
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="menuitem"
              onClick={() => { if (l.ready) setActive(l.code); setOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              style={{ fontSize: 13, color: l.ready ? 'var(--ink)' : 'var(--mid)', opacity: l.ready ? 1 : 0.7 }}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
