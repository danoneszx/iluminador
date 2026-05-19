import { prisma } from '@/app/api/_utils/prisma';
import { getCurrentUser } from '@/app/api/_utils/authCurrentUser';
import { successResponse, errorResponse, logError } from '@/app/api/_utils/responseHandler';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const auth = await getCurrentUser(req);
    if (!auth.ok) return auth.response;

    const now = new Date();
    const sub = await prisma.planSubscription.findFirst({
      where: {
        userId: auth.user.userId,
        status: 'active',
        endsAt: { gt: now },
      },
      orderBy: { endsAt: 'desc' },
      select: { planKey: true, endsAt: true },
    });

    return successResponse({
      user: {
        id: auth.user.userId,
        email: auth.user.email,
        deviceId: auth.user.deviceId,
        isAdmin: auth.user.isAdmin,
      },
      plan: sub ? { planKey: sub.planKey, endsAt: sub.endsAt } : null,
    });
  } catch (error) {
    logError('me_route', error);
    return errorResponse('Erro ao buscar usuário', 500);
  }
}

