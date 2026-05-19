import { ratelimit } from '@/app/api/_utils/redisRateLimit';
import { NextResponse } from 'next/server';
import { prisma } from '@/app/api/_utils/prisma';
import { getCurrentUser } from '@/app/api/_utils/authCurrentUser';

// Anti-abuse: max 5 redemptions per user per day
const MAX_REDEMPTIONS_PER_DAY = 5;
// Anti-abuse: max 3 different codes per device per hour
const MAX_CODES_PER_DEVICE_HOUR = 3;

export async function POST(req: Request) {
  const clientIp = req.headers.get('x-real-ip') || '127.0.0.1';
  const { success } = await ratelimit.limit(clientIp);
  if (!success) {
    return NextResponse.json({ ok: false, error: 'too_many_requests' }, { status: 429 });
  }

  const auth = await getCurrentUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const code = String(body?.code || '').trim().toUpperCase();

  if (!code || code.length < 4) {
    return NextResponse.json({ ok: false, error: 'invalid_code' }, { status: 400 });
  }

  // Check anti-abuse: redemptions today
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const redeemTodayCount = await prisma.planCodeRedemption.count({
    where: {
      userId: auth.user.userId,
      redeemedAt: { gte: dayAgo },
    },
  });

  if (redeemTodayCount >= MAX_REDEMPTIONS_PER_DAY) {
    await prisma.auditLog.create({
      data: {
        userId: auth.user.userId,
        action: 'abuse_detected_redeem_daily_limit',
        meta: JSON.stringify({ attemptCount: redeemTodayCount }),
        ip: req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || null,
        deviceId: auth.user.deviceId || null,
        userAgent: req.headers.get('user-agent') || null,
      },
    }).catch(() => null);

    return NextResponse.json(
      { ok: false, error: 'redeem_limit_exceeded' },
      { status: 429 }
    );
  }

  // Check anti-abuse: multiple codes per device per hour
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const uniqueCodesLastHour = await prisma.planCodeRedemption.findMany({
    where: {
      deviceId: auth.user.deviceId || undefined,
      redeemedAt: { gte: hourAgo },
    },
    select: { planCodeId: true },
    distinct: ['planCodeId'],
  });

  if (uniqueCodesLastHour.length >= MAX_CODES_PER_DEVICE_HOUR) {
    await prisma.auditLog.create({
      data: {
        userId: auth.user.userId,
        action: 'abuse_detected_multiple_codes_device',
        meta: JSON.stringify({ codeCount: uniqueCodesLastHour.length }),
        ip: req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || null,
        deviceId: auth.user.deviceId || null,
        userAgent: req.headers.get('user-agent') || null,
      },
    }).catch(() => null);

    return NextResponse.json(
      { ok: false, error: 'too_many_codes_device' },
      { status: 429 }
    );
  }

  const planCode = await prisma.planCode.findUnique({
    where: { code },
    select: { id: true, planKey: true, days: true, isActive: true },
  });

  if (!planCode || !planCode.isActive) {
    // Don't leak code existence to prevent enumeration
    await prisma.auditLog.create({
      data: {
        userId: auth.user.userId,
        action: 'invalid_code_attempt',
        meta: JSON.stringify({ code }),
        ip: req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || null,
        deviceId: auth.user.deviceId || null,
      },
    }).catch(() => null);

    return NextResponse.json({ ok: false, error: 'code_invalid' }, { status: 400 });
  }

  // Prevent redemption re-use
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + planCode.days * 24 * 60 * 60 * 1000);

  const redemption = await prisma.planCodeRedemption
    .create({
      data: {
        planCodeId: planCode.id,
        userId: auth.user.userId,
        ip: req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || null,
        deviceId: auth.user.deviceId || null,
      },
    })
    .catch(async () => {
      // If already redeemed by same user
      return null;
    });

  if (!redemption) {
    return NextResponse.json({ ok: false, error: 'code_already_redeemed' }, { status: 409 });
  }

  // Create/activate subscription
  await prisma.planSubscription
    .create({
      data: {
        userId: auth.user.userId,
        planKey: planCode.planKey,
        status: 'active',
        startsAt,
        endsAt,
      },
    })
    .catch(async () => {
      // If user redeems again or unique issues, keep consistent by activating latest.
      await prisma.planSubscription

        .updateMany({
          where: { userId: auth.user.userId, planKey: planCode.planKey },
          data: { status: 'inactive' },
        })
        .catch(() => null);

      await prisma.planSubscription.create({
        data: {
          userId: auth.user.userId,
          planKey: planCode.planKey,
          status: 'active',
          startsAt,
          endsAt,
        },
      });
    });

  // Audit log — successful redemption
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || null;
  const userAgent = req.headers.get('user-agent') || null;

  await prisma.auditLog.create({
    data: {
      userId: auth.user.userId,
      action: 'plan_code_redeem_success',
      meta: JSON.stringify({
        code: code,
        planKey: planCode.planKey,
        days: planCode.days,
      }),
      ip,
      deviceId: auth.user.deviceId || null,
      userAgent,
    },
  }).catch(() => null);

  return NextResponse.json({
    ok: true,
    plan: {
      planKey: planCode.planKey,
      startsAt,
      endsAt,
    },
  });
}


