/**
 * Prisma util.
 *
 * Problema atual: Turbopack + prisma gerado está instável neste ambiente.
 * Para o site iniciar, usamos um "DB local" em memória quando o Prisma real
 * não conseguir inicializar.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type PrismaClient = any;

declare global {
  var __prisma: unknown;
}

type UserRow = {
  id: string;
  email: string;
  passwordHash: string;
  status: string;
};

type SessionRow = {
  id: string;
  userId: string;
  deviceId: string;
  refreshJti: string;
  createdAt: Date;
  lastSeenAt: Date;
};

type PlanSubscriptionRow = {
  // Prisma real tem id, mas o fallback não precisa disso para o site funcionar:
  // as rotas usam planKey/endsAt/status/userId.
  planKey: string;
  endsAt: Date;
  status: string;
  userId: string;
};

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function getMemoryPrisma(): PrismaClient {
  const usersByEmail = new Map<string, UserRow>();
  const sessionsById = new Map<string, SessionRow>();
  const refreshJtiToSessionId = new Map<string, string>();

  type PlanCodeRow = {
    id: string;
    code: string;
    planKey: string;
    days: number;
    createdAt: Date;
    createdBy?: string | null;
    isActive: boolean;
  };

  type PlanCodeRedemptionRow = {
    id: string;
    planCodeId: string;
    userId: string;
    redeemedAt: Date;
    ip?: string | null;
    deviceId?: string | null;
  };

  type AuditLogRow = {
    id: string;
    userId?: string | null;
    action: string;
    meta?: unknown;
    ip?: string | null;
    deviceId?: string | null;
    userAgent?: string | null;
    createdAt: Date;
  };

  const planCodesByCode = new Map<string, PlanCodeRow>();
  const planCodeRedemptions: PlanCodeRedemptionRow[] = [];
  const planSubs: PlanSubscriptionRow[] = [];
  const auditLogs: AuditLogRow[] = [];

  const prisma = {
    user: {
      findUnique: async ({ where, select }: { where: { id?: string; email?: string }; select?: any }) => {
        // Support by id (used in /api/me) and by email (used in login/register).
        if (where.id) {
          for (const u of usersByEmail.values()) {
            if (u.id === where.id) {
              return select ? { id: u.id, email: u.email } : u;
            }
          }
          return null;
        }

        if (where.email) {
          const email = where.email.toLowerCase();
          const u = usersByEmail.get(email);
          if (!u) return null;
          return select ? { id: u.id, email: u.email } : u;
        }

        return null;
      },
      create: async ({ data, select }: { data: UserRow; select?: any }) => {
        const email = data.email.toLowerCase();
        const user: UserRow = {
          id: data.id ?? makeId('user'),
          email,
          passwordHash: data.passwordHash,
          status: data.status ?? 'active',
        };
        usersByEmail.set(email, user);
        if (select) return { id: user.id, email: user.email };
        return user;
      },
    },

    session: {
      findFirst: async ({ where }: { where: { userId: string; deviceId: string } }) => {
        for (const s of sessionsById.values()) {
          if (s.userId === where.userId && s.deviceId === where.deviceId) return s;
        }
        return null;
      },
      create: async ({
        data,
        select,
      }: {
        data: Omit<SessionRow, 'id' | 'createdAt' | 'lastSeenAt'>;
        select?: any;
      }) => {
        const now = new Date();
        const session: SessionRow = {
          id: makeId('sess'),
          userId: data.userId,
          deviceId: data.deviceId,
          refreshJti: data.refreshJti,
          createdAt: now,
          lastSeenAt: now,
        };
        sessionsById.set(session.id, session);
        refreshJtiToSessionId.set(session.refreshJti, session.id);

        if (select) {
          return {
            id: session.id,
            deviceId: session.deviceId,
            createdAt: session.createdAt,
            lastSeenAt: session.lastSeenAt,
          };
        }
        return session;
      },
      update: async ({
        where,
        data,
        select,
      }: {
        where: { id: string };
        data: Partial<SessionRow>;
        select?: any;
      }) => {
        const existing = sessionsById.get(where.id);
        if (!existing) throw new Error('session_not_found');

        const updated: SessionRow = {
          ...existing,
          ...data,
        };

        sessionsById.set(updated.id, updated);

        if (data.refreshJti) {
          refreshJtiToSessionId.set(updated.refreshJti, updated.id);
        }

        if (select) {
          return {
            id: updated.id,
            deviceId: updated.deviceId,
            createdAt: updated.createdAt,
            lastSeenAt: updated.lastSeenAt,
          };
        }
        return updated;
      },
      deleteMany: async ({ where }: { where: { userId: string; refreshJti: string } }) => {
        const toDelete: string[] = [];
        for (const s of sessionsById.values()) {
          if (s.userId === where.userId && s.refreshJti === where.refreshJti) toDelete.push(s.id);
        }
        for (const id of toDelete) {
          const s = sessionsById.get(id);
          if (s) refreshJtiToSessionId.delete(s.refreshJti);
          sessionsById.delete(id);
        }
        return { count: toDelete.length };
      },
      findUnique: async ({ where, select }: { where: { refreshJti: string }; select?: any }) => {
        const sessionId = refreshJtiToSessionId.get(where.refreshJti);
        if (!sessionId) return null;
        const s = sessionsById.get(sessionId);
        if (!s) return null;

        if (select) {
          return {
            id: s.id,
            userId: s.userId,
            deviceId: s.deviceId,
            ...(select.createdAt ? { createdAt: s.createdAt } : {}),
          };
        }
        return s;
      },
    },

    loginAttempt: {
      create: async () => ({ id: makeId('login_attempt') }),
    },

    auditLog: {
      create: async ({ data }: { data: any }) => {
        const row: AuditLogRow = {
          id: makeId('audit'),
          userId: data.userId ?? null,
          action: String(data.action ?? ''),
          meta: data.meta,
          ip: data.ip ?? null,
          deviceId: data.deviceId ?? null,
          userAgent: data.userAgent ?? null,
          createdAt: new Date(),
        };
        auditLogs.push(row);
        return { id: row.id };
      },
    },

    planSubscription: {
      findFirst: async ({
        where,
        select,
      }: {
        where: any;
        select?: any;
      }) => {
        const now = new Date();
        const userId = where.userId as string;
        const status = where.status as string | undefined;
        const endsAtGt = where.endsAt?.gt ?? now;

        const filtered = planSubs
          .filter((p) => p.userId === userId)
          .filter((p) => (status ? p.status === status : true))
          .filter((p) => p.endsAt > endsAtGt)
          .sort((a, b) => b.endsAt.getTime() - a.endsAt.getTime());

        const hit = filtered[0];
        if (!hit) return null;

        if (select) return { planKey: hit.planKey, endsAt: hit.endsAt, status: hit.status };
        return hit;
      },

      create: async ({ data }: { data: any }) => {
        const row: PlanSubscriptionRow = {
          userId: data.userId,
          planKey: data.planKey,
          status: data.status ?? 'active',
          endsAt: data.endsAt,
        };
        planSubs.push(row);
        return row;
      },

      updateMany: async ({ where, data }: { where: any; data: any }) => {
        const userId = where.userId as string;
        const planKey = where.planKey as string;

        let count = 0;
        for (let i = 0; i < planSubs.length; i++) {
          const p = planSubs[i];
          if (p.userId === userId && p.planKey === planKey) {
            planSubs[i] = { ...p, status: data.status };
            count++;
          }
        }
        return { count };
      },
    },

    planCode: {
      findUnique: async ({ where, select }: { where: { code: string }; select?: any }) => {
        const code = where.code;
        const codeRow = planCodesByCode.get(code);
        if (!codeRow) return null;

        if (select) {
          return {
            id: codeRow.id,
            planKey: codeRow.planKey,
            days: codeRow.days,
            isActive: codeRow.isActive,
          };
        }
        return codeRow;
      },

      create: async ({ data }: { data: any }) => {
        const now = new Date();
        const codeUpper = String(data.code).toUpperCase();

        const row: PlanCodeRow = {
          id: makeId('plancode'),
          code: codeUpper,
          planKey: String(data.planKey),
          days: Number(data.days),
          createdAt: now,
          createdBy: data.createdBy ?? null,
          isActive: data.isActive ?? true,
        };

        planCodesByCode.set(codeUpper, row);
        return row;
      },

      findMany: async ({
        where,
        take,
        skip,
        orderBy,
        select,
      }: {
        where?: any;
        take?: number;
        skip?: number;
        orderBy?: any;
        select?: any;
      }) => {
        const planKey = where?.planKey as string | undefined;

        let rows = Array.from(planCodesByCode.values());
        if (planKey) rows = rows.filter((r) => r.planKey === planKey);

        if (orderBy?.createdAt === 'desc') rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        if (orderBy?.createdAt === 'asc') rows.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

        const s = skip ?? 0;
        const t = take ?? rows.length;
        rows = rows.slice(s, s + t);

        const wantCount = Boolean(select?._count?.select?.redemptions);

        return rows.map((r) => {
          const base: any = {};
          if (select?.code) base.code = r.code;
          if (select?.planKey) base.planKey = r.planKey;
          if (select?.days) base.days = r.days;
          if (select?.isActive) base.isActive = r.isActive;
          if (select?.createdAt) base.createdAt = r.createdAt;

          if (wantCount) {
            const redeemCount = planCodeRedemptions.filter((x) => x.planCodeId === r.id).length;
            base._count = { redemptions: redeemCount };
          }

          return base;
        });
      },

      count: async ({ where }: { where?: any }) => {
        const planKey = where?.planKey as string | undefined;
        let rows = Array.from(planCodesByCode.values());
        if (planKey) rows = rows.filter((r) => r.planKey === planKey);
        return rows.length;
      },
    },

    planCodeRedemption: {
      count: async ({ where }: { where: any }) => {
        const userId = where.userId as string;
        const gte = where.redeemedAt?.gte as Date | undefined;

        return planCodeRedemptions.filter((r) => {
          if (r.userId !== userId) return false;
          if (gte && r.redeemedAt < gte) return false;
          return true;
        }).length;
      },

      findMany: async ({
        where,
        select,
        distinct,
      }: {
        where: any;
        select?: any;
        distinct?: string[];
      }) => {
        const deviceId = where.deviceId as string | undefined;
        const gte = where.redeemedAt?.gte as Date | undefined;

        let filtered = planCodeRedemptions.filter((r) => {
          if (deviceId && r.deviceId !== deviceId) return false;
          if (gte && r.redeemedAt < gte) return false;
          return true;
        });

        if (distinct?.includes('planCodeId')) {
          const seen = new Set<string>();
          const out: Array<{ planCodeId: string }> = [];
          for (const r of filtered) {
            if (seen.has(r.planCodeId)) continue;
            seen.add(r.planCodeId);
            out.push({ planCodeId: r.planCodeId });
          }
          filtered = out as any;
        }

        if (select?.planCodeId) {
          return filtered.map((r: any) => ({ planCodeId: r.planCodeId }));
        }

        return filtered;
      },

      create: async ({ data }: { data: any }) => {
        // Prisma unique: @@unique([planCodeId, userId])
        const exists = planCodeRedemptions.some((r) => r.planCodeId === data.planCodeId && r.userId === data.userId);
        if (exists) throw new Error('unique_constraint_failed');

        const row: PlanCodeRedemptionRow = {
          id: makeId('red'),
          planCodeId: data.planCodeId,
          userId: data.userId,
          redeemedAt: new Date(),
          ip: data.ip ?? null,
          deviceId: data.deviceId ?? null,
        };
        planCodeRedemptions.push(row);
        return row;
      },
    },
  };

  return prisma;
}

function getPrismaClient(): PrismaClient {
  const globalAny = globalThis as unknown as { __prisma?: PrismaClient };
  if (globalAny.__prisma) return globalAny.__prisma;

  const memoryPrisma = getMemoryPrisma();

  // tenta carregar Prisma real; se falhar, usa memoryPrisma
  try {
    const dynamicRequire = eval('require') as NodeRequire;
    const prismaModuleName = '@' + 'prisma' + '/' + 'client';
    const prismaPackage = dynamicRequire(prismaModuleName) as { PrismaClient?: new () => any };

    const PrismaClientCtor = prismaPackage.PrismaClient;
    if (!PrismaClientCtor) {
      globalAny.__prisma = memoryPrisma;
      return memoryPrisma;
    }

    const client = new PrismaClientCtor();
    globalAny.__prisma = client;
    return client;
  } catch {
    globalAny.__prisma = memoryPrisma;
    return memoryPrisma;
  }
}

export const prisma: PrismaClient = getPrismaClient();
