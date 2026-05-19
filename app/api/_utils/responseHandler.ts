import { NextResponse } from 'next/server';
import type { ApiError, ApiSuccess } from '@/app/api/types';

/**
 * Cria resposta de sucesso padronizada
 */
export function successResponse<T extends Record<string, unknown>>(
  data: T,
  status = 200
): NextResponse<ApiSuccess<T>> {
  return NextResponse.json({ ok: true, ...data }, { status });
}

/**
 * Cria resposta de erro padronizada
 */
export function errorResponse(
  error: string,
  status = 400,
  code?: string,
  details?: Record<string, unknown>
): NextResponse<ApiError> {
  const response: ApiError = {
    ok: false,
    error,
    ...(code && { code }),
    ...(details && { details }),
  };
  return NextResponse.json(response, { status });
}

/**
 * Log estruturado de erro
 */
export function logError(context: string, error: unknown, extra?: Record<string, unknown>) {
  const timestamp = new Date().toISOString();
  const errorMessage = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  console.error(JSON.stringify({
    timestamp,
    context,
    error: errorMessage,
    stack,
    ...extra,
  }));
}

/**
 * Wrapper para tratamento seguro de erros em rotas
 */
export async function safeHandler<T>(
  handler: () => Promise<NextResponse<T>>,
  context: string
): Promise<NextResponse<T>> {
  try {
    return await handler();
  } catch (error) {
    logError(context, error);
    return errorResponse('Internal server error', 500) as NextResponse<T>;
  }
}
