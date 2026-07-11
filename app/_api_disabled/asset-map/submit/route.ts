import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabase } from '@/lib/supabase';

export const runtime = 'nodejs';

const ResourceSubmissionSchema = z.object({
  name: z.string().min(2).max(200),
  category: z.string().min(2).max(60),
  city: z.string().min(2).max(120),
  market_slug: z.string().min(2).max(80),
  address: z.string().max(300).optional(),
  phone: z.string().max(40).optional(),
  website: z.string().url().max(400).optional(),
  hours: z.string().max(200).optional(),
  service_area: z.string().max(300).optional(),
  populations_served: z.array(z.string()).max(20).optional(),
  eligibility: z.string().max(500).optional(),
  source_url: z.string().url().max(400).optional(),
  notes: z.string().max(1500).optional(),
});

// Simple in-memory rate limit per IP
const RATE_LIMIT_BUCKET = new Map<string, { count: number; reset: number }>();
const LIMIT = 5;
const WINDOW_MS = 60_000;

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT_BUCKET.get(ip);
  if (!entry || entry.reset < now) {
    RATE_LIMIT_BUCKET.set(ip, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  entry.count += 1;
  if (entry.count > LIMIT) return false;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = ResourceSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'validation_failed', issues: parsed.error.issues }, { status: 400 });
  }
  const record = {
    ...parsed.data,
    verification_status: 'pending',
    last_verified: null,
  };
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('civic_resources')
        .insert(record)
        .select('id')
        .single();
      if (error) throw error;
      return NextResponse.json({ ok: true, id: data?.id, persisted: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown';
      return NextResponse.json({ ok: false, error: msg }, { status: 500 });
    }
  }
  // No Supabase configured — accept-and-acknowledge for dev/preview.
  return NextResponse.json({ ok: true, persisted: false, dev_message: 'Supabase not configured; submission acknowledged but not stored.' });
}
