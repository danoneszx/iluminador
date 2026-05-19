// Tipos de resposta API padrão
export type ApiSuccess<T> = {
  ok: true;
} & T;

export type ApiError = {
  ok: false;
  error: string;
  code?: string;
  details?: Record<string, unknown>;
};

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;

// Constantes
export const PLANS = {
  FREE: 'FREE',
  PREMIUM: 'Plano Iluminador',
} as const;

export const PLAN_KEYS = Object.values(PLANS);
export type PlanKey = typeof PLANS[keyof typeof PLANS];

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'invalid_credentials',
  INVALID_EMAIL: 'invalid_email',
  WEAK_PASSWORD: 'weak_password',
  EMAIL_EXISTS: 'email_exists',
  NO_REFRESH_COOKIE: 'no_refresh_cookie',
  INVALID_REFRESH_JWT: 'invalid_refresh_jwt',
  INVALID_REFRESH_PAYLOAD: 'invalid_refresh_payload',
  SESSION_NOT_FOUND: 'session_not_found',
  UNAUTHORIZED: 'unauthorized',
  RATE_LIMITED: 'rate_limited',
} as const;

export const JWT_EXPIRY = {
  ACCESS: 60 * 15, // 15 minutos
  REFRESH: 60 * 60 * 24 * 30, // 30 dias
  PASSWORD_RESET: 60 * 60, // 1 hora
} as const;

export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutos
  MAX_REQUESTS: 120,
  LOGIN_WINDOW_MS: 15 * 60 * 1000,
  LOGIN_MAX_REQUESTS: 5,
} as const;
