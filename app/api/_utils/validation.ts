import { z } from 'zod';

// Auth
export const registerSchema = z.object({
  email: z.string().email('Email inválido').toLowerCase(),
  password: z.string().min(8, 'Senha deve ter no mínimo 8 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido').toLowerCase(),
  password: z.string().min(1, 'Senha é obrigatória'),
  deviceId: z.string().max(120).default('unknown_device'),
});

export const refreshSchema = z.object({
  deviceId: z.string().max(120).default('unknown_device'),
});

// Plan Codes
export const createPlanCodeSchema = z.object({
  planKey: z.string().min(1, 'Plano é obrigatório'),
  days: z.number().int().min(1, 'Dias deve ser >= 1').max(3650, 'Máximo 10 anos'),
  quantity: z.number().int().min(1, 'Quantidade >= 1').max(1000, 'Máximo 1000 por vez'),
});

export const redeemCodeSchema = z.object({
  code: z.string().min(1, 'Código é obrigatório').toUpperCase(),
  deviceId: z.string().max(120).default('unknown_device'),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreatePlanCodeInput = z.infer<typeof createPlanCodeSchema>;
export type RedeemCodeInput = z.infer<typeof redeemCodeSchema>;

// Validation helper
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): { ok: true; data: T } | { ok: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { ok: true, data: result.data };
  }
  
  const errors: Record<string, string> = {};
  result.error.errors.forEach(err => {
    const path = err.path.join('.');
    errors[path] = err.message;
  });
  
  return { ok: false, errors };
}
