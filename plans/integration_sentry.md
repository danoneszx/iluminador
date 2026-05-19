# Plano de Integração: Sentry para Monitoramento

## 1. Objetivo
Implementar rastreamento de erros e monitoramento de performance para identificar falhas em tempo real.

## 2. Etapas
1. **Configuração:** Criar projeto no Sentry e obter DSN.
2. **Instalação:** Adicionar `@sentry/nextjs`.
3. **Instrumentação:** Configurar `next.config.js` e arquivos de inicialização do Sentry.
4. **Log de Erros:** Atualizar `app/api/_utils/responseHandler.ts` e `logError` para enviar erros críticos automaticamente ao Sentry.
5. **Validação:** Testar envio de erro proposital para dashboard do Sentry.

## 3. Diagrama de Fluxo
```mermaid
graph TD
    A[Runtime Error] --> B[Sentry SDK];
    B --> C[Sentry Backend];
    C --> D[Alerta (Email/Slack)];
```
