# Plano de Migração: SQLite para PostgreSQL

## 1. Visão Geral
O projeto atualmente utiliza SQLite (`dev.db`), o que é excelente para desenvolvimento local, mas limita a escalabilidade e funcionalidades em produção (ex: concorrência, suporte a tipos avançados, monitoramento). Migraremos para um banco PostgreSQL gerenciado.

## 2. Etapas do Plano
1. **Configuração de Ambiente:** Provisionar banco PostgreSQL (ex: Supabase, Neon ou Railway).
2. **Atualização do Schema:** Ajustar `prisma/schema.prisma` para suportar tipos específicos de PostgreSQL (ex: `uuid` se necessário).
3. **Migração de Dados:** Criar script de exportação (do SQLite) e importação (para Postgres).
4. **Atualização de Variáveis:** Configurar `DATABASE_URL` no `.env.production`.
5. **Testes:** Validação de queries críticas e integridade referencial.
6. **Deploy:** Atualização do pipeline de CI/CD.

## 3. Diagrama de Fluxo
```mermaid
graph TD
    A[SQLite Local] --> B{Exportação Dados};
    B --> C[JSON Export];
    C --> D{Script Importação};
    D --> E[PostgreSQL Produção];
    E --> F[Atualização Prisma Client];
```

## 4. Riscos
- Incompatibilidade de tipos de dados entre SQLite e Postgres.
- Downtime durante a migração.
- Necessidade de atualizar o Prisma Client em todas as instâncias.
