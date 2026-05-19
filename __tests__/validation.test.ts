import { describe, it, expect } from 'vitest';
import { validateInput, loginSchema, registerSchema, createPlanCodeSchema } from '@/app/api/_utils/validation';

describe('Validation', () => {
  describe('loginSchema', () => {
    it('should validate valid login', () => {
      const result = validateInput(loginSchema, {
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.email).toBe('test@example.com');
        expect(result.data.password).toBe('password123');
      }
    });

    it('should reject invalid email', () => {
      const result = validateInput(loginSchema, {
        email: 'invalid-email',
        password: 'password123',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.email).toBeDefined();
      }
    });

    it('should reject missing password', () => {
      const result = validateInput(loginSchema, {
        email: 'test@example.com',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.password).toBeDefined();
      }
    });
  });

  describe('registerSchema', () => {
    it('should validate valid registration', () => {
      const result = validateInput(registerSchema, {
        email: 'newuser@example.com',
        password: 'securepass123',
      });

      expect(result.ok).toBe(true);
    });

    it('should reject weak password', () => {
      const result = validateInput(registerSchema, {
        email: 'test@example.com',
        password: 'short',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.password).toContain('8');
      }
    });
  });

  describe('createPlanCodeSchema', () => {
    it('should validate valid plan code creation', () => {
      const result = validateInput(createPlanCodeSchema, {
        planKey: 'FREE',
        days: 30,
        quantity: 10,
      });

      expect(result.ok).toBe(true);
    });

    it('should reject invalid quantity', () => {
      const result = validateInput(createPlanCodeSchema, {
        planKey: 'FREE',
        days: 30,
        quantity: 2000, // Exceeds max of 1000
      });

      expect(result.ok).toBe(false);
    });

    it('should reject zero days', () => {
      const result = validateInput(createPlanCodeSchema, {
        planKey: 'FREE',
        days: 0,
        quantity: 10,
      });

      expect(result.ok).toBe(false);
    });
  });
});
