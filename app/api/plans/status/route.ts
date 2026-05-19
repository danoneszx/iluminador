import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { getCurrentUser } from '@/app/api/_utils/authCurrentUser';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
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
    select: { planKey: true, endsAt: true, status: true },
  });

  return NextResponse.json({
    ok: true,
    user: { id: auth.user.userId, email: auth.user.email },
    plan: sub
      ? {
          planKey: sub.planKey,
          status: sub.status,
          endsAt: sub.endsAt,
        }
      : { planKey: 'FREE', status: 'inactive', endsAt: null },
  });
}

