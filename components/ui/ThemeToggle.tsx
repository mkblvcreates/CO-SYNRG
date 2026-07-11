'use client';

import { useTheme } from '@/lib/theme-context';

export function ThemeToggle({ size = 40 }: { size?: number }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to day cycle' : 'Switch to night cycle'}
      onClick={toggle}
      className="glass-tight rounded-full flex items-center justify-center transition-transform hover:scale-105"
      style={{ width: size, height: size }}
    >
      {isDark ? (
        // moon
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />
        </svg>
      ) : (
        // sun
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          {[0,45,90,135,180,225,270,315].map((a) => (
            <rect
              key={a}
              x="11.25" y="2" width="1.5" height="3.5" rx="0.75"
              fill="currentColor"
              transform={`rotate(${a} 12 12)`}
            />
          ))}
        </svg>
      )}
    </button>
  );
}
