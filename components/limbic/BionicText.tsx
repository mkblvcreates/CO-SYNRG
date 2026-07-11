'use client';

import React from 'react';

/**
 * BionicText — subtle Bionic-Reading style text rendering.
 *
 * v0.10: Pulled back to a near-invisible boost (default 0.18) and the
 * stagger animation removed entirely. The bold prefix is now a soft
 * weight uplift, not a visual effect — it reads as natural type, not
 * as a kinetic particle treatment.
 *
 * Reserved for editorial moments. Body copy can opt-in via the boost
 * prop but should keep boost <= 0.22 to avoid pattern fatigue.
 */

interface Props {
  children: string;
  boost?: number; // 0.18 default — soft bold prefix only
  className?: string;
  /** Reserved for legacy call-sites. Stagger animation removed in v0.10. */
  stagger?: boolean;
}

function splitWord(word: string, ratio: number): [string, string] {
  if (word.length <= 1) return [word, ''];
  if (word.length === 2) return [word[0], word[1]];
  const cut = Math.max(1, Math.ceil(word.length * ratio));
  return [word.slice(0, cut), word.slice(cut)];
}

export function BionicText({ children, boost = 0.18, className }: Props) {
  // Tokenize: keep whitespace tokens intact so layout matches original
  const tokens = children.split(/(\s+)/);

  return (
    <span className={className} data-bionic>
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok)) return <React.Fragment key={i}>{tok}</React.Fragment>;
        const [bold, rest] = splitWord(tok, boost);
        return (
          <span key={i}>
            <b style={{ fontWeight: 600 }}>{bold}</b>
            {rest && <span style={{ fontWeight: 300 }}>{rest}</span>}
          </span>
        );
      })}
    </span>
  );
}
