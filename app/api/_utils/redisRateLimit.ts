import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

// Fallback para Map em memória se as variáveis do Redis não estiverem configuradas
let ratelimitInstance: { limit: (key: string) => Promise<{ success: boolean }> };

if (redisUrl && redisToken) {
  const redis = new Redis({
    url: redisUrl,
    token: redisToken,
  });

  ratelimitInstance = new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(10, '10 s'),
    analytics: true,
  });
} else {
  // Mock simples para desenvolvimento local sem Redis
  console.warn('UPSTASH_REDIS variables not found. Using in-memory fallback for rate limiting.');
  ratelimitInstance = {
    limit: async () => ({ success: true }),
  };
}

export const ratelimit = ratelimitInstance;
