import { ratelimit } from '@/app/api/_utils/redisRateLimit';
import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { getCurrentUser } from '@/app/api/_utils/authCurrentUser';
import { clearRefreshCookie } from '@/app/api/_utils/authCookie';
import { successResponse, errorResponse, logError } from '@/app/api/_utils/responseHandler';

export async function POST(req: Request) {
  const clientIp = req.headers.get('x-real-ip') || '127.0.0.1';
  const { success } = await ratelimit.limit(clientIp);
  if (!success) {
    return NextResponse.json({ ok: false, error: 'too_many_requests' }, { status: 429 });
  }

  try {
    const auth = await getCurrentUser(req);
    if (!auth.ok) return auth.response;

    // Deletar sessão
    await prisma.session.delete({
      where: { id: auth.user.sessionId },
    }).catch((e: unknown) => logError('session_delete', e));

    // Log de logout
    await prisma.auditLog.create({
      data: {
        userId: auth.user.userId,
        action: 'user_logout',
        ip: req.headers.get('x-forwarded-for') || 'unknown_ip',
        deviceId: auth.user.deviceId,
        userAgent: req.headers.get('user-agent'),
      },
    }).catch((e: unknown) => logError('audit_log', e));

    const response = successResponse({ message: 'Logout realizado com sucesso' });
    clearRefreshCookie(response);
    return response;
  } catch (error) {
    logError('logout_route', error);
    return errorResponse('Erro ao fazer logout', 500);
  }
}
