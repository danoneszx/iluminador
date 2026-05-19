import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { getRefreshSecret, verifyJwt } from '@/app/api/_utils/jwt';
import { getRefreshCookie } from '@/app/api/_utils/authCookie';
// import { getClientKey } from '@/app/api/_utils/rateLimit';
import { AUTH_ERRORS } from '@/app/api/types';

export type CurrentUser = {
  userId: string;
  email: string;
  deviceId: string;
  sessionId: string;
  isAdmin: boolean;
};

export type AuthResult =
  | { ok: true; user: CurrentUser }
  | { ok: false; response: NextResponse };

function unauthorized(reason: string) {
  // Para o frontend do MVP, queremos evitar 401 no console quando não está autenticado.
  // O app trata a resposta via { ok:false }.
  return NextResponse.json({ ok: false, error: reason }, { status: 200 });
}

export async function getCurrentUser(req: Request): Promise<AuthResult> {
  const cookie = getRefreshCookie(req);
  if (!cookie) return { ok: false, response: unauthorized(AUTH_ERRORS.NO_REFRESH_COOKIE) };

  const refresh = verifyJwt(cookie, { secret: getRefreshSecret() });
  if (!refresh.ok) {
    return { ok: false, response: unauthorized(AUTH_ERRORS.INVALID_REFRESH_JWT) };
  }

  const payload = refresh.payload as { sub?: string; typ?: string; deviceId?: string };
  const userId = typeof payload.sub === 'string' ? payload.sub : null;
  const typ = String(payload.typ || '');
  const deviceId = typeof payload.deviceId === 'string' ? payload.deviceId : 'unknown_device';

  if (!userId || typ !== 'refresh') {
    return { ok: false, response: unauthorized(AUTH_ERRORS.INVALID_REFRESH_PAYLOAD) };
  }

  // Find the session by refreshJti (we store refresh token as refreshJti)
  const session = await prisma.session.findUnique({
    where: { refreshJti: cookie },
    select: { id: true, userId: true, deviceId: true },
  });

  if (!session || session.userId !== userId) {
    return { ok: false, response: unauthorized(AUTH_ERRORS.SESSION_NOT_FOUND) };
  }

  // Refresh cookie can be replayed across devices if the DB entry changed; ensure deviceId matches JWT.
  if (session.deviceId !== deviceId) {
    return { ok: false, response: unauthorized('device_mismatch') };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, isAdmin: true },
  });

  if (!user) return { ok: false, response: unauthorized(AUTH_ERRORS.SESSION_NOT_FOUND) };

  // Basic anti-spoof check: we do not hard-block, but it can be used later.
  // const _clientKey = getClientKey(req);
  // void _clientKey;

  return {
    ok: true,
    user: {
      userId: user.id,
      email: user.email,
      deviceId: session.deviceId,
      sessionId: session.id,
      isAdmin: user.isAdmin,
    },
  };
}

/**
 * Check if user is admin by email (from env) or database flag
 */
export async function isUserAdmin(userIdOrEmail: string): Promise<boolean> {
  // Check env list first (legacy)
  if (isAdminEmail(userIdOrEmail)) {
    return true;
  }

  // Check database
  try {
    const user = await prisma.user.findUnique({
      where: { email: userIdOrEmail },
      select: { isAdmin: true },
    });
    return user?.isAdmin ?? false;
  } catch {
    return false;
  }
}

export function isAdminEmail(email: string) {
  const raw =
    (process.env.ADMIN_EMAILS || '').trim() ||
    (process.env.ADMIN_EMAIL || '').trim();

  if (!raw) return false;

  const set = new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );

  return set.has(email.toLowerCase());
}
