'use client';

/**
 * AppLink — proxy-safe link for static export under sites.pplx.app proxy.
 *
 * The build uses Next `trailingSlash: true`, so every route is emitted as
 * `route/index.html`. Static file servers + S3 resolve `route/` to
 * `route/index.html` automatically, so we just need to output correct
 * relative directory paths — NO `.html` suffix.
 *
 * Usage:  <AppLink href="/whitepaper/">Whitepaper</AppLink>
 * Renders: <a href="./whitepaper/">  when on root,
 *          <a href="../whitepaper/"> when on /ecosystem/foo
 *
 * For homepage links use href="/" which resolves to ./
 *
 * NEVER uses localStorage/cookies. Computes path entirely from
 * usePathname() at render time.
 */

import { ReactNode, AnchorHTMLAttributes, useMemo } from 'react';
import { usePathname } from 'next/navigation';

type Props = {
  href: string;
  children?: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;

function buildRelative(targetPath: string, currentPathname: string | null): string {
  // Normalize the target — always directory-style with trailing slash.
  let t = targetPath;
  if (t === '/') t = '/';
  // strip leading slash for relative building
  const rel = t === '/' ? '' : t.replace(/^\//, '');

  // Count nesting depth of the current path (ignore proxy prefix).
  const path = (currentPathname || '/').toLowerCase();
  let depth = 0;
  if (path.includes('/ecosystem/')) depth = 1;
  if (path.includes('/calibration/')) depth = 1;

  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  // For homepage, return "./" (which resolves to index.html of current dir);
  // for any other route, return "./route/" (with trailing slash).
  if (rel === '') return prefix;
  // Ensure the resolved path ends with a slash so static servers auto-serve index.html
  const withSlash = rel.endsWith('/') ? rel : rel + '/';
  return prefix + withSlash;
}

export function AppLink({ href, children, ...rest }: Props) {
  const pathname = usePathname();
  const resolved = useMemo(() => {
    if (href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) {
      return href;
    }
    return buildRelative(href, pathname);
  }, [href, pathname]);

  return (
    <a href={resolved} {...rest}>
      {children}
    </a>
  );
}
