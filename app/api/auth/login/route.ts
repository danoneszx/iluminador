import { prisma } from '@/app/api/_utils/prisma';
import { ratelimit } from '@/app/api/_utils/redisRateLimit';
import { scryptSync, timingSafeEqual } from 'node:crypto';
import { signJwt, getAccessSecret, getRefreshSecret } from '@/app/api/_utils/jwt';
import { setRefreshCookie } from '@/app/api/_utils/authCookie';
import { loginSchema, validateInput } from '@/app/api/_utils/validation';
import { successResponse, errorResponse, logError } from '@/app/api/_utils/responseHandler';
import { AUTH_ERRORS, JWT_EXPIRY } from '@/app/api/types';

function hashPassword(password: string, salt: Buffer) {
  const derived = scryptSync(password, salt, 64);
  return derived.toString('hex');
}

function passwordMatches(password: string, stored: string) {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(hashHex, 'hex');
  const actualBuf = Buffer.from(hashPassword(password, salt), 'hex');
  return expected.length === actualBuf.length && timingSafeEqual(expected, actualBuf);
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown_ip';
  const { success } = await ratelimit.limit(ip);
  if (!success) return errorResponse('Muitas tentativas', 429, 'RATE_LIMITED');

  try {
    const userAgent = req.headers.get('user-agent');

    const body = await req.json().catch(() => ({}));
    const validation = validateInput(loginSchema, body);

    if (!validation.ok) {
      return errorResponse('Validação falhou', 400, 'VALIDATION_ERROR', validation.errors);
    }

    const { email, password, deviceId } = validation.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !passwordMatches(password, user.passwordHash)) {
      // Log attempt
      await prisma.loginAttempt.create({
        data: {
          ip,
          deviceId,
          email,
          success: false,
          reason: 'invalid_credentials',
        },
      }).catch((e: unknown) => logError('login_attempt_log', e));

      return errorResponse('Email ou senha inválidos', 401, AUTH_ERRORS.INVALID_CREDENTIALS);
    }

    if (user.status !== 'active') {
      return errorResponse('Conta desativada', 403, 'ACCOUNT_INACTIVE');
    }

    // Create refresh token
    const refreshToken = signJwt(
      { sub: user.id, typ: 'refresh', deviceId },
      { secret: getRefreshSecret(), expiresInSec: JWT_EXPIRY.REFRESH }
    );

    // Gerenciar sessão
    const existingSession = await prisma.session.findFirst({
      where: { userId: user.id, deviceId },
    });

    const session = existingSession
      ? await prisma.session.update({
          where: { id: existingSession.id },
          data: { refreshJti: refreshToken, lastSeenAt: new Date() },
          select: { id: true, deviceId: true, createdAt: true, lastSeenAt: true },
        })
      : await prisma.session.create({
          data: { userId: user.id, deviceId, refreshJti: refreshToken },
          select: { id: true, deviceId: true, createdAt: true, lastSeenAt: true },
        });

    const accessToken = signJwt(
      { sub: user.id, email: user.email, typ: 'access' },
      { secret: getAccessSecret(), expiresInSec: JWT_EXPIRY.ACCESS }
    );

    // Log successful login
    await prisma.loginAttempt.create({
      data: { ip, deviceId, email, success: true },
    }).catch((e: unknown) => logError('login_attempt_log', e));

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'user_login',
        ip,
        deviceId,
        userAgent,
        meta: JSON.stringify({ sessionId: session.id }),
      },
    }).catch((e: unknown) => logError('audit_log', e));

    const response = successResponse({
      accessToken,
      user: { id: user.id, email: user.email, isAdmin: user.isAdmin },
      session,
    });

    setRefreshCookie(response, refreshToken);
    return response;
  } catch (error) {
    logError('login_route', error);
    return errorResponse('Erro ao fazer login', 500);
  }
}
