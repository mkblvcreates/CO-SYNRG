import { NextRequest, NextResponse } from 'next/server';
import { loadCivicResources } from '@/lib/resources';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const market = url.searchParams.get('market') || undefined;
  const result = await loadCivicResources({ marketSlug: market });
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
