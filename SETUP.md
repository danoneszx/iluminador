# 🌟 Iluminador - Setup e Instalação

## 📋 Pré-requisitos

- Node.js 18+
- npm ou yarn
- Git

## 🚀 Instalação Rápida

### 1. Clonar e instalar dependências

```bash
cd iluminador
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` e configure:

```env
# Database (SQLite local)
DATABASE_URL="file:./dev.db"

# JWT Secrets (gere novos valores)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

JWT_ACCESS_SECRET="<gere-novo>"
JWT_REFRESH_SECRET="<gere-novo>"
JWT_RESET_SECRET="<gere-novo>"

# Admin
ADMIN_EMAILS="seu-email@example.com"
```

### 3. Configurar banco de dados

```bash
npx prisma migrate dev
npx prisma db seed
```

### 4. Iniciar desenvolvimento

```bash
npm run dev
```

Acesse http://localhost:3000

## 🔐 Segurança - Checklist

- ✅ JWT com 32 caracteres aleatórios
- ✅ Rate limiting ativado
- ✅ CSP headers configurados
- ✅ HSTS habilitado
- ✅ Password hashing com scrypt
- ✅ Session management com deviceId

## 📦 Build para Produção

```bash
npm run build
npm start
```

## 🗄️ Database

### SQLite (Desenvolvimento)

```env
DATABASE_URL="file:./dev.db"
```

### PostgreSQL (Produção)

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

## 🔧 Estrutura do Projeto

```
app/
├── api/              # Rotas API
│   ├── auth/        # Autenticação
│   ├── _utils/      # Utilities (jwt, auth, validation)
│   └── admin/       # Admin endpoints
├── components/      # Componentes React
├── dashboard/       # Dashboard
└── layout.tsx       # Root layout

prisma/
├── schema.prisma    # Schema do banco
└── seed.js          # Seed inicial

public/             # Arquivos estáticos
```

## 📚 API Endpoints

### Auth

- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Renovar token
- `POST /api/auth/logout` - Logout

### User

- `GET /api/me` - Dados do usuário autenticado
- `POST /api/plans/redeem` - Resgatar código de plano

### Admin

- `POST /api/admin/codes` - Criar códigos
- `GET /api/admin/codes` - Listar códigos
- `GET /api/admin/logs` - Listar logs

## 🧪 Testes

```bash
# Testes unitários
npm run test

# Testes E2E
npm run test:e2e
```

## 📝 Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `DATABASE_URL` | URL do banco de dados | - |
| `JWT_ACCESS_SECRET` | Secret para access token | - |
| `JWT_REFRESH_SECRET` | Secret para refresh token | - |
| `JWT_RESET_SECRET` | Secret para reset token | - |
| `ADMIN_EMAILS` | Lista de emails admin | - |
| `IP_RATE_LIMIT_WINDOW_MS` | Janela de rate limit (ms) | 900000 |
| `IP_RATE_LIMIT_MAX` | Max requests por janela | 120 |

## 🐛 Troubleshooting

### Erro: "Missing env: JWT_ACCESS_SECRET"

Verifique se `.env.local` existe e tem as variáveis configuradas.

### Erro: "database already exists"

```bash
rm dev.db
npx prisma migrate dev
```

### Porta 3000 já em uso

```bash
npm run dev -- -p 3001
```

## 📞 Suporte

Para problemas, consulte:
- [Documentação Next.js](https://nextjs.org/docs)
- [Documentação Prisma](https://www.prisma.io/docs)
- [Issues do Projeto](./TODO.md)

## 📄 Licença

Proprietary - Iluminador
