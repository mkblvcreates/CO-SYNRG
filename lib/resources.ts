import { promises as fs } from 'fs';
import path from 'path';
import { getServerSupabase } from './supabase';

export interface CivicResource {
  id: string;
  name: string;
  category: string;
  city: string;
  market_slug: string;
  address?: string;
  phone?: string;
  phone_e164?: string;
  website?: string;
  hours?: string;
  service_area?: string;
  populations_served?: string[];
  eligibility?: string;
  verification_status?: string;
  last_verified?: string;
  source_url?: string;
  notes?: string;
  lat?: number;
  lng?: number;
}

export interface ResourcesResult {
  resources: CivicResource[];
  updated_at: string;
  source: 'supabase' | 'disk';
}

async function readFromDisk(): Promise<CivicResource[]> {
  // Prefer the copied public file (works on Vercel), fall back to workspace path.
  const candidates = [
    path.join(process.cwd(), 'public', 'data', 'cohesion-real-resources.json'),
    '/home/user/workspace/cohesion-real-resources.json',
  ];
  for (const p of candidates) {
    try {
      const text = await fs.readFile(p, 'utf-8');
      const json = JSON.parse(text);
      return (json.resources || []) as CivicResource[];
    } catch {
      /* try next */
    }
  }
  return [];
}

export async function loadCivicResources(opts: { marketSlug?: string } = {}): Promise<ResourcesResult> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      let q = sb.from('civic_resources').select('*');
      if (opts.marketSlug) q = q.eq('market_slug', opts.marketSlug);
      const { data, error } = await q;
      if (!error && data) {
        return { resources: data as CivicResource[], updated_at: new Date().toISOString(), source: 'supabase' };
      }
    } catch {
      /* fall through to disk */
    }
  }
  const all = await readFromDisk();
  const filtered = opts.marketSlug ? all.filter((r) => r.market_slug === opts.marketSlug) : all;
  return { resources: filtered, updated_at: new Date().toISOString(), source: 'disk' };
}
