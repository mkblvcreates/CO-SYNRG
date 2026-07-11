import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSupabase } from '@/lib/supabase';
import { randomUUID } from 'crypto';

export const runtime = 'nodejs';

const Body = z.object({
  source: z.string().min(1).max(200),
  text: z.string().min(1).max(20_000),
  metadata: z.record(z.string(), z.any()).optional(),
});

export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization') || '';
  const expected = process.env.SYNERG_DIRECTIVE_TOKEN;
  if (!expected) {
    return NextResponse.json({ error: 'directive_token_not_configured' }, { status: 503 });
  }
  if (!auth.startsWith('Bearer ') || auth.slice(7).trim() !== expected) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'validation_failed', issues: parsed.error.issues }, { status: 400 });
  }
  const id = randomUUID();
  const record = {
    id,
    source: parsed.data.source,
    text: parsed.data.text,
    metadata: parsed.data.metadata ?? {},
    created_at: new Date().toISOString(),
  };
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { error } = await sb.from('directives').insert(record);
      if (error) throw error;
      return NextResponse.json({ id, accepted: true, persisted: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown';
      return NextResponse.json({ id, accepted: false, error: msg }, { status: 500 });
    }
  }
  // Dev/preview mode — log to server stdout, acknowledge.
  console.log('[directive][dev]', record);
  return NextResponse.json({ id, accepted: true, persisted: false });
}
