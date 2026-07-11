// v0.13 content loader — typed, single source of truth.
// Edits to /content/v13.json flow through this module.

import raw from '@/content/v13.json';

export type V13Pillar = {
  glyph: string;
  title: string;
  body: string;
};

export type V13Framework = {
  n: string;
  title: string;
  body: string;
};

export type V13Partner = {
  name: string;
  org: string;
  domain: string;
};

export type V13OnRamp = {
  id: string;
  title: string;
  body: string;
};

export type V13Content = {
  version: string;
  codename: string;
  passcode: string;
  bootPhrase: string[];
  nav: {
    anchors: { id: string; label: string }[];
  };
  arrival: { eyebrow: string; title: string; subtitle: string; body: string };
  spine: {
    eyebrow: string;
    title: string;
    subtitle: string;
    principle: string;
    zones: { id: string; label: string }[];
    decks: { id: string; label: string }[];
    footer: string;
  };
  oneCohesion: {
    eyebrow: string;
    title: string;
    subtitle: string;
    purpose: string;
    pillars: V13Pillar[];
    frameworks: V13Framework[];
    partners: V13Partner[];
  };
  hub: { eyebrow: string; title: string; subtitle: string; body: string };
  campus: { eyebrow: string; title: string; subtitle: string; body: string };
  onRamps: { eyebrow: string; title: string; cards: V13OnRamp[]; closing?: string };
};

export const V13: V13Content = raw as V13Content;
