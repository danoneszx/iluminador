import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { getCurrentUser } from '@/app/api/_utils/authCurrentUser';
import { randomBytes } from 'node:crypto';
import { PLAN_KEYS } from '@/app/api/types';

export const dynamic = 'force-dynamic';

function generateCode(): string {
  // Format: XXXX-XXXX-XXXX (12 alphanumeric chars + 2 hyphens)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  const bytes = randomBytes(12);
  for (let i = 0; i < 12; i++) {
    code += chars[bytes[i] % chars.length];
    if ((i + 1) % 4 === 0 && i < 11) code += '-';
  }
  return code;
}

export async function POST(req: Request) {
  const auth = await getCurrentUser(req);
  if (!auth.ok) return auth.response;

  if (!auth.user.isAdmin) {
    return NextResponse.json({ ok: false, error: 'admin_only' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const planKey = String(body?.planKey || '').trim();
  const days = parseInt(body?.days || '0');
  const quantity = parseInt(body?.quantity || '1');

  if (!planKey || !(PLAN_KEYS as readonly string[]).includes(planKey) || days < 1 || quantity < 1 || quantity > 1000) {
    return NextResponse.json({ ok: false, error: 'invalid_input' }, { status: 400 });
  }

  const codes: string[] = [];

  for (let i = 0; i < quantity; i++) {
    let code = generateCode();
    let attempts = 0;
    
    // Ensure code is unique (retry if collision)
    while (attempts < 10) {
      const existing = await prisma.planCode.findUnique({ where: { code } });
      if (!existing) break;
      code = generateCode();
      attempts++;
    }

    if (attempts >= 10) {
      continue; // Skip this code if we can't generate unique
    }

    try {
      const created = await prisma.planCode.create({
        data: {
          code,
          planKey,
          days,
          createdBy: auth.user.email,
          isActive: true,
        },
      });
      codes.push(created.code);
    } catch (error) {
      void error;
      // Silently skip on error
    }

  }

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: auth.user.userId,
      action: 'admin_create_plan_codes',
      meta: JSON.stringify({ planKey, days, quantity: codes.length }),
      ip: req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || null,
      deviceId: auth.user.deviceId || null,
    },
  }).catch(() => null);

  return NextResponse.json({
    ok: true,
    codes,
    createdCount: codes.length,
  });
}

// GET: List plan codes
export async function GET(req: Request) {
  const auth = await getCurrentUser(req);
  if (!auth.ok) return auth.response;

  if (!auth.user.isAdmin) {
    return NextResponse.json({ ok: false, error: 'admin_only' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const planKey = searchParams.get('planKey') || undefined;
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 500);
  const offset = parseInt(searchParams.get('offset') || '0');

  const codes = await prisma.planCode.findMany({
    where: planKey ? { planKey } : undefined,
    take: limit,
    skip: offset,
    orderBy: { createdAt: 'desc' },
    select: {
      code: true,
      planKey: true,
      days: true,
      isActive: true,
      createdAt: true,
      _count: { select: { redemptions: true } },
    },
  });

  const total = await prisma.planCode.count({
    ...(planKey ? { where: { planKey } } : {}),
  })

    const typedCodes = codes as Array<{
      code: string;
      planKey: string;
      days: number;
      isActive: boolean;
      createdAt: string | Date;
      _count: { redemptions: number };
    }>;

  return NextResponse.json({
    ok: true,
    codes: typedCodes.map((c) => ({
      code: c.code,
      planKey: c.planKey,
      days: c.days,
      isActive: c.isActive,
      createdAt: c.createdAt,
      redeemCount: c._count.redemptions,
    })),
    pagination: { total, limit, offset },
  });

}
