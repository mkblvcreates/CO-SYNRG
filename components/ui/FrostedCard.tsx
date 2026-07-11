'use client';

import React from 'react';
import styles from './FrostedCard.module.css';

interface FrostedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tight?: boolean;
  signal?: boolean;
  as?: keyof React.JSX.IntrinsicElements;
  innerClassName?: string;
}

export function FrostedCard({
  children,
  tight,
  signal,
  className = '',
  innerClassName = '',
  ...rest
}: FrostedCardProps) {
  const classes = [
    styles.frosted,
    tight ? styles.tight : '',
    signal ? styles.signal : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      <span aria-hidden className={styles.frostedNoise} />
      <div className={`${styles.frostedInner} ${innerClassName}`}>
        {signal && (
          <span
            aria-hidden
            className="signal-dot"
            style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', zIndex: 5 }}
          />
        )}
        {children}
      </div>
    </div>
  );
}

/** Bare frosted surface helper — for nav pills, filter chips, etc. that want
 *  the glass styling but no internal padding rules. */
export function FrostedSurface({
  children,
  tight,
  className = '',
  ...rest
}: FrostedCardProps) {
  const classes = [styles.frosted, tight ? styles.tight : '', className].filter(Boolean).join(' ');
  return (
    <div className={classes} {...rest}>
      <span aria-hidden className={styles.frostedNoise} />
      <div style={{ position: 'relative', zIndex: 4 }}>{children}</div>
    </div>
  );
}
