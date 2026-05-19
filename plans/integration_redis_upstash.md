# Plano de Integração: Redis (Upstash) para Rate Limiting

## 1. Objetivo
Substituir o armazenamento local (`Map`) do rate limiting por Redis distribuído para garantir consistência em ambientes multi-instância (serverless).

## 2. Etapas
1. **Configuração:** Obter credenciais do Upstash (REDIS_URL, REDIS_TOKEN).
2. **Dependência:** Instalar `@upstash/ratelimit` e `@upstash/redis`.
3. **Refatoração:** Substituir `app/api/_utils/rateLimit.ts` para usar o cliente Redis.
4. **Configuração:** Adicionar variáveis de ambiente ao `.env`.
5. **Testes:** Validar limite de requisições em diferentes rotas.

## 3. Diagrama de Fluxo
```mermaid
graph TD
    A[API Request] --> B{Rate Limit Check};
    B --> C[Upstash Redis];
    C -- Limit Exceeded --> D[429 Too Many Requests];
    C -- Allowed --> E[Continue Execution];
```

## 4. Variáveis de Ambiente
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
