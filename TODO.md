# TODO - Revisão do Site Iluminador

## Escopo
Revisar e melhorar o site (frontend, backend, segurança, performance e manutenção) conforme decisão: **tudo acima**.

## Checklist
- [ ] Criar/centralizar tipos e utilitários de fetch/erro
- [ ] Remover imports não utilizados e limpar código morto
- [ ] Refatorar páginas grandes em componentes menores (principalmente `app/page.tsx` e `app/dashboard/page.tsx`)
- [ ] Padronizar `fetchJson` e tratamento de `ok/erro` entre rotas e UI
- [ ] Endurecer segurança (CSP do `middleware.ts`, validações de inputs)
- [ ] Otimizar performance (re-render, custo por frame no Three.js)
- [ ] Ajustar UX (remover `alert` onde for possível, ou trocar por componentes de feedback)
- [x] Rodar `npm run lint`
- [x] Rodar `npm run build`
- [x] Rodar `npm run dev` e fazer testes manuais: login/register, dashboard, redeem, admin

- [x] Iterar correções com base em erros de build/lint e testes

## Bugs corrigidos
- [x] **seed.js hashPassword**: keylen era 16384, deveria ser 64 (igual a `login/route.ts` e `register/route.ts`). Usuários criados pelo seed não conseguiam logar.

## Testes realizados (2026-05-19)

### Testes unitários (vitest): 20/20 ✓
- `__tests__/helpers.test.ts` — 12 testes (sanitizeString, isValidEmail, generateCode, retryAsync)
- `__tests__/validation.test.ts` — 8 testes (loginSchema, registerSchema, createPlanCodeSchema)

### Testes de integração API: 28/28 ✓

**Autenticação (12 testes)**
- [x] `GET /api/health` — retorna ok
- [x] `GET /api/me` (sem cookie) — retorna `{ok: false, error: "no_refresh_cookie"}`
- [x] `POST /api/auth/login` (credenciais corretas) — retorna token + cookie
- [x] `GET /api/me` (autenticado) — retorna user + isAdmin
- [x] `GET /api/plans/status` — retorna plano do usuário
- [x] `POST /api/plans/redeem` (código inválido) — retorna `code_invalid`
- [x] `POST /api/auth/register` (novo email) — cria conta, retorna 201
- [x] `POST /api/auth/register` (email duplicado) — retorna 409 `email_exists`
- [x] `POST /api/auth/login` (senha vazia) — retorna 400 validação
- [x] `POST /api/auth/login` (senha errada) — retorna 401 `invalid_credentials`
- [x] `POST /api/auth/logout` — retorna ok, limpa sessão
- [x] `GET /api/me` (após logout) — retorna `{ok: false}`

**Admin + Redeem (16 testes)**
- [x] Login como admin (isAdmin: true)
- [x] Login como user normal (isAdmin: false)
- [x] Non-admin tenta criar código → 403 `admin_only`
- [x] Admin cria código FREE (30 dias, qty 2) → retorna 2 códigos
- [x] Admin cria código Premium "Plano Iluminador" (90 dias) → retorna código
- [x] Admin lista códigos → paginação + contagem
- [x] User resgata código FREE → plano ativado até +30 dias
- [x] Plan status após redeem → `active`, `endsAt` correto
- [x] User resgata mesmo código de novo → 409 `code_already_redeemed`
- [x] Admin resgata código premium → plano ativado até +90 dias
- [x] Admin plan status → `Plano Iluminador`, active
- [x] Admin visualiza audit logs → retorna logs recentes
- [x] Non-admin tenta ver audit logs → 403 `admin_only`
- [x] Admin cria código com planKey inválido → 400 `invalid_input`
- [x] `GET /` (homepage) → 200, HTML válido
- [x] `GET /dashboard` (sem auth SSR) → 307 redirect para `/`
