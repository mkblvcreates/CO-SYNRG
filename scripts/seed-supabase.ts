/**
 * Idempotent Supabase seeder for SYNERG.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/seed-supabase.ts
 *
 * Reads /public/data/cohesion-real-resources.json and upserts into
 * the `civic_resources` table. Safe to run repeatedly.
 *
 * Expected table schema (create in Supabase SQL editor):
 *
 *   create table if not exists civic_resources (
 *     id text primary key,
 *     name text not null,
 *     category text,
 *     city text,
 *     market_slug text,
 *     address text,
 *     phone text,
 *     phone_e164 text,
 *     website text,
 *     hours text,
 *     service_area text,
 *     populations_served jsonb,
 *     eligibility text,
 *     verification_status text,
 *     last_verified text,
 *     source_url text,
 *     notes text,
 *     lat double precision,
 *     lng double precision,
 *     created_at timestamptz default now(),
 *     updated_at timestamptz default now()
 *   );
 *
 *   create table if not exists directives (
 *     id bigserial primary key,
 *     directive text not null,
 *     payload jsonb,
 *     received_at timestamptz default now()
 *   );
 *
 *   create table if not exists applications (
 *     id bigserial primary key,
 *     name text not null,
 *     organization text,
 *     role text,
 *     email text not null,
 *     phone text,
 *     website text,
 *     city text,
 *     application_type text,
 *     bringing text,
 *     needing text,
 *     visibility text,
 *     files text,
 *     consent boolean,
 *     received_at timestamptz default now()
 *   );
 *
 *   create table if not exists field_notes (
 *     id bigserial primary key,
 *     category text,
 *     title text not null,
 *     body text,
 *     published_at timestamptz default now()
 *   );
 *
 *   create table if not exists council_members (
 *     id text primary key,
 *     name text,
 *     council text,
 *     role text,
 *     bio text
 *   );
 */
import { promises as fs } from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

interface Resource {
  id: string;
  name: string;
  category?: string;
  city?: string;
  market_slug?: string;
  populations_served?: string[];
  [k: string]: unknown;
}

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
    process.exit(1);
  }
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const file = path.join(process.cwd(), 'public', 'data', 'cohesion-real-resources.json');
  const text = await fs.readFile(file, 'utf-8');
  const json = JSON.parse(text) as { resources: Resource[] };
  const rows = (json.resources || []).map((r) => ({
    ...r,
    populations_served: r.populations_served ?? null,
  }));
  console.log(`[seed] read ${rows.length} resources from disk.`);

  // Upsert in batches of 50 to stay polite.
  const BATCH = 50;
  let inserted = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const slice = rows.slice(i, i + BATCH);
    const { error } = await client
      .from('civic_resources')
      .upsert(slice, { onConflict: 'id' });
    if (error) {
      console.error(`[seed] batch ${i}-${i + slice.length} failed:`, error.message);
      process.exit(1);
    }
    inserted += slice.length;
    console.log(`[seed] upserted ${inserted}/${rows.length}`);
  }
  console.log('[seed] complete.');
}

main().catch((e) => {
  console.error('[seed] fatal:', e);
  process.exit(1);
});
