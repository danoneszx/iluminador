import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { getCurrentUser } from '@/app/api/_utils/authCurrentUser';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const auth = await getCurrentUser(req);
  if (!auth.ok) return auth.response;

  if (!auth.user.isAdmin) {
    return NextResponse.json({ ok: false, error: 'admin_only' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 1000);
  const offset = parseInt(searchParams.get('offset') || '0');

  const logs = await prisma.auditLog.findMany({
    take: limit,
    skip: offset,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      userId: true,
      action: true,
      ip: true,
      deviceId: true,
      createdAt: true,
      meta: true,
    },
  });

  const total = await prisma.auditLog.count();

  return NextResponse.json({
    ok: true,
    logs,
    pagination: { total, limit, offset },
  });
}
