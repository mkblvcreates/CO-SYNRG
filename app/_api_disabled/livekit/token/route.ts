import { NextRequest, NextResponse } from 'next/server';
import { AccessToken } from 'livekit-server-sdk';
import { z } from 'zod';

export const runtime = 'nodejs';

const Body = z.object({
  identity: z.string().min(1).max(120),
  room: z.string().optional(),
});

export async function POST(req: NextRequest) {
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
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const url = process.env.LIVEKIT_URL;
  const defaultRoom = process.env.SOLEA_AGENT_NAME || 'solea-orbitl-v00';

  if (!apiKey || !apiSecret || !url) {
    return NextResponse.json(
      {
        error: 'livekit_not_configured',
        message:
          'LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and LIVEKIT_URL must be set in env. Currently running in dev/preview mode without a valid token.',
        url: url ?? null,
      },
      { status: 503 },
    );
  }

  const room = parsed.data.room || defaultRoom;
  const at = new AccessToken(apiKey, apiSecret, {
    identity: parsed.data.identity,
    ttl: 60 * 30, // 30 minutes
  });
  at.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  const token = await at.toJwt();
  return NextResponse.json({ token, url, room });
}
