import { prisma } from '@/app/api/_utils/prisma';
import { ratelimit } from '@/app/api/_utils/redisRateLimit';
import { verifyJwt, signJwt, getAccessSecret, getRefreshSecret } from '@/app/api/_utils/jwt';
import { getRefreshCookie } from '@/app/api/_utils/authCookie';
import { successResponse, errorResponse, logError } from '@/app/api/_utils/responseHandler';
import { JWT_EXPIRY, AUTH_ERRORS } from '@/app/api/types';

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown_ip';
  const { success } = await ratelimit.limit(ip);
  if (!success) return errorResponse('Muitas tentativas', 429, 'RATE_LIMITED');

  try {
    const refreshToken = getRefreshCookie(req);
    if (!refreshToken) {
      return errorResponse('Token de refresh não encontrado', 401, AUTH_ERRORS.NO_REFRESH_COOKIE);
    }

    const verified = verifyJwt(refreshToken, { secret: getRefreshSecret() });
    if (!verified.ok) {
      return errorResponse('Token inválido ou expirado', 401, AUTH_ERRORS.INVALID_REFRESH_JWT);
    }

    const decoded = verified.payload;
    if ((decoded as Record<string, unknown>).typ !== 'refresh') {
      return errorResponse('Token inválido', 401, AUTH_ERRORS.INVALID_REFRESH_PAYLOAD);
    }

    const userId = (decoded as { sub?: unknown }).sub as string;

    // Verificar sessão
    const session = await prisma.session.findUnique({
      where: { refreshJti: refreshToken },
      select: { id: true, userId: true, deviceId: true },
    });

    if (!session || session.userId !== userId) {
      return errorResponse('Sessão inválida', 401, AUTH_ERRORS.SESSION_NOT_FOUND);
    }

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, status: true, isAdmin: true },
    });

    if (!user || user.status !== 'active') {
      return errorResponse('Conta desativada', 403, 'ACCOUNT_INACTIVE');
    }

    // Gerar novo access token
    const newAccessToken = signJwt(
      { sub: user.id, email: user.email, typ: 'access' },
      { secret: getAccessSecret(), expiresInSec: JWT_EXPIRY.ACCESS }
    );

    // Atualizar last seen
    await prisma.session.update({
      where: { id: session.id },
      data: { lastSeenAt: new Date() },
    }).catch((e: unknown) => logError('session_update', e));

    return successResponse({
      accessToken: newAccessToken,
      user: { id: user.id, email: user.email, isAdmin: user.isAdmin },
    });
  } catch (error) {
    logError('refresh_route', error);
    return errorResponse('Erro ao renovar token', 500);
  }
}
