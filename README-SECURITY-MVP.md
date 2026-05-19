# MVP Security/Backend (rascunho)

Este documento resume o que já foi iniciado:
- Prisma schema com modelos: User, Session, LoginAttempt, PlanSubscription, PlanCode, PlanCodeRedemption, AuditLog.
- `.env.example` com `DATABASE_URL` e segredos JWT.

Próximos passos (para eu implementar):
- Criar `.env.local` a partir de `.env.example` (você preenche DATABASE_URL e secrets).
- Rodar `prisma migrate dev`.
- Criar rotas/handlers no Next app (API Routes no app router):
  - /api/auth/register
  - /api/auth/login
  - /api/auth/refresh
  - /api/auth/logout
  - /api/plans/entitlement (server-side)
  - /api/codes/redeem
  - /api/audit (admin)
- Implementar anti-burla: rate limiting + bloqueio progressivo.
- Implementar anti-edição (anti-fraude): autorização e validações server-side, logs detalhados.
- Implementar controle de múltiplos logins no mesmo celular/dispositivo via deviceId + refresh token único.

