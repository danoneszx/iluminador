import { prisma } from '@/app/api/_utils/prisma';
import { ratelimit } from '@/app/api/_utils/redisRateLimit';
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { signJwt, getAccessSecret, getRefreshSecret } from '@/app/api/_utils/jwt';
import { setRefreshCookie } from '@/app/api/_utils/authCookie';
import { registerSchema, validateInput } from '@/app/api/_utils/validation';
import { successResponse, errorResponse, logError } from '@/app/api/_utils/responseHandler';
import { AUTH_ERRORS, JWT_EXPIRY } from '@/app/api/types';

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string, salt: Buffer) {
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return derived.toString('hex');
}

async function passwordToStoredFormat(password: string) {
  const salt = randomBytes(16);
  const hash = await hashPassword(password, salt);
  return `${salt.toString('hex')}:${hash}`;
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown_ip';
  const { success } = await ratelimit.limit(ip);
  if (!success) return errorResponse('Muitas tentativas', 429, 'RATE_LIMITED');

  try {
    const userAgent = req.headers.get('user-agent');

    const body = await req.json().catch(() => ({}));
    const validation = validateInput(registerSchema, body);

    if (!validation.ok) {
      return errorResponse('Validação falhou', 400, 'VALIDATION_ERROR', validation.errors);
    }

    const { email, password } = validation.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return errorResponse('Email já registrado', 409, AUTH_ERRORS.EMAIL_EXISTS);
    }

    const passwordHash = await passwordToStoredFormat(password);
    const user = await prisma.user.create({
      data: { email, passwordHash, status: 'active' },
      select: { id: true, email: true, isAdmin: true },
    });

    // Auto-login
    const accessToken = signJwt(
      { sub: user.id, email: user.email, typ: 'access' },
      { secret: getAccessSecret(), expiresInSec: JWT_EXPIRY.ACCESS }
    );

    const refreshToken = signJwt(
      { sub: user.id, typ: 'refresh', deviceId: 'unknown_device' },
      { secret: getRefreshSecret(), expiresInSec: JWT_EXPIRY.REFRESH }
    );

    // Create initial session
    await prisma.session.create({
      data: {
        userId: user.id,
        deviceId: 'unknown_device',
        refreshJti: refreshToken,
      },
    }).catch((e: unknown) => logError('session_create', e));

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'user_register',
        ip,
        deviceId: 'unknown_device',
        userAgent,
      },
    }).catch((e: unknown) => logError('audit_log', e));

    const response = successResponse(
      { user, accessToken },
      201
    );

    setRefreshCookie(response, refreshToken);
    return response;
  } catch (error) {
    logError('register_route', error);
    return errorResponse('Erro ao registrar', 500);
  }
}
