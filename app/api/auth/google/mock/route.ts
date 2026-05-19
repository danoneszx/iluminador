import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { ratelimit } from '@/app/api/_utils/redisRateLimit';
import { signJwt, getAccessSecret, getRefreshSecret } from '@/app/api/_utils/jwt';
import { setRefreshCookie } from '@/app/api/_utils/authCookie';

function safeDeviceId(req: Request) {
  const ua = String(req.headers.get('user-agent') || '');
  const raw = `mock_${ua.slice(0, 30)}_${Math.random().toString(16).slice(2)}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export async function POST(req: Request) {
  const clientIp = req.headers.get('x-real-ip') || '127.0.0.1';
  const { success } = await ratelimit.limit(clientIp);
  if (!success) {
    return NextResponse.json({ ok: false, error: 'too_many_requests' }, { status: 429 });
  }

  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown_ip';
    const deviceId = safeDeviceId(req);

    // Cria um usuário mock (sem credenciais reais)
    const email = `google.user+${Date.now()}@mock.local`;

    // passwordHash é obrigatório no schema atual.
    const passwordHash = 'mock_password_hash';
    const providerId = `mock_${Date.now()}`;

    // Compatível com fallback “memory prisma”: não tem upsert.
    const existingUser = await prisma.user.findUnique({ where: { email } });

    const user =
      existingUser ??
      (await prisma.user.create({
        data: {
          email,
          passwordHash,
          provider: 'google',
          providerId,
        },
      }));

    const userId = user.id;


    // Create refresh token + session (mesmo padrão do login)
    const refreshToken = signJwt(
      { sub: userId, typ: 'refresh', deviceId },
      { secret: getRefreshSecret(), expiresInSec: 60 * 60 * 24 * 30 }
    );

    const existingSession = await prisma.session.findFirst({ where: { userId, deviceId } });

    const session = existingSession
      ? await prisma.session.update({
          where: { id: existingSession.id },
          data: { refreshJti: refreshToken, lastSeenAt: new Date() },
        })
      : await prisma.session.create({
          data: {
            userId,
            deviceId,
            refreshJti: refreshToken,
          },
        });


    const accessToken = signJwt(
      { sub: userId, email: user.email, typ: 'access' },
      { secret: getAccessSecret(), expiresInSec: 60 * 15 }
    );

    const res = NextResponse.json({
      ok: true,
      accessToken,
      user: { id: userId, email: user.email },
      session,
      mock: true,
      ip,
    });


    setRefreshCookie(res, refreshToken);

    return res;
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        error: 'google_mock_failed',
        detail,
      },
      { status: 500 }
    );
  }
}

