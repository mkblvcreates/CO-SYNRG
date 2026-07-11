import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabase } from '@/lib/supabase';

export const runtime = 'nodejs';

const ApplicationSchema = z.object({
  name: z.string().min(2).max(200),
  organization: z.string().max(200).optional().default(''),
  role: z.string().max(200).optional().default(''),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional().default(''),
  website: z.string().max(400).optional().default(''),
  city: z.string().max(200).optional().default(''),
  application_type: z.string().min(2).max(120),
  bringing: z.string().max(2000).optional().default(''),
  needing: z.string().max(2000).optional().default(''),
  visibility: z.enum(['public', 'private', 'confidential']).default('private'),
  files: z.string().max(2000).optional().default(''),
  consent: z.boolean(),
});

const RATE = new Map<string, { count: number; reset: number }>();
const LIMIT = 4;
const WINDOW = 60_000;

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const e = RATE.get(ip);
  if (!e || e.reset < now) {
    RATE.set(ip, { count: 1, reset: now + WINDOW });
    return true;
  }
  e.count += 1;
  return e.count <= LIMIT;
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
  const parsed = ApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'validation_failed', issues: parsed.error.issues }, { status: 400 });
  }
  if (!parsed.data.consent) {
    return NextResponse.json({ error: 'consent_required' }, { status: 400 });
  }
  const record = { ...parsed.data, received_at: new Date().toISOString() };
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { error } = await sb.from('applications').insert(record);
      if (error) throw error;
      return NextResponse.json({ ok: true, persisted: true });
    } catch (err) {
      // Log but still acknowledge — applications should never silently lose.
      console.error('[applications] persist error:', err);
      return NextResponse.json({ ok: true, persisted: false, dev_message: 'Submission acknowledged; persistence failed.' });
    }
  }
  console.log('[applications] new submission (no Supabase):', JSON.stringify(record));
  return NextResponse.json({ ok: true, persisted: false, dev_message: 'Supabase not configured; submission acknowledged.' });
}
