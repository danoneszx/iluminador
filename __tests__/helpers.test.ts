import { describe, it, expect } from 'vitest';
import {
  sanitizeString,
  isValidEmail,
  generateCode,
  retryAsync,
} from '@/app/api/_utils/helpers';

describe('Helpers', () => {
  describe('sanitizeString', () => {
    it('should trim whitespace', () => {
      expect(sanitizeString('  hello world  ')).toBe('hello world');
    });

    it('should limit length', () => {
      const result = sanitizeString('a'.repeat(100), 50);
      expect(result.length).toBe(50);
    });

    it('should handle non-string input', () => {
      expect(sanitizeString(123)).toBe('');
      expect(sanitizeString(null)).toBe('');
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct emails', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user+tag@domain.co.uk')).toBe(true);
    });

    it('should reject invalid emails', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('user@.com')).toBe(false);
    });

    it('should reject non-string input', () => {
      expect(isValidEmail(123 as unknown as string)).toBe(false);
      expect(isValidEmail(null as unknown as string)).toBe(false);
    });
  });

  describe('generateCode', () => {
    it('should generate code of correct length', () => {
      const code = generateCode(12);
      expect(code.length).toBe(12);
    });

    it('should generate uppercase codes', () => {
      const code = generateCode(10);
      expect(code).toMatch(/^[A-Z0-9]+$/);
    });

    it('should generate different codes', () => {
      const code1 = generateCode(10);
      const code2 = generateCode(10);
      expect(code1).not.toBe(code2);
    });
  });

  describe('retryAsync', () => {
    it('should succeed on first try', async () => {
      let attempts = 0;
      const result = await retryAsync(async () => {
        attempts++;
        return 'success';
      });

      expect(result).toBe('success');
      expect(attempts).toBe(1);
    });

    it('should retry on failure', async () => {
      let attempts = 0;
      const result = await retryAsync(
        async () => {
          attempts++;
          if (attempts < 3) throw new Error('fail');
          return 'success';
        },
        3,
        10
      );

      expect(result).toBe('success');
      expect(attempts).toBe(3);
    });

    it('should give up after max retries', async () => {
      const error = new Error('persistent failure');
      
      await expect(
        retryAsync(
          async () => {
            throw error;
          },
          2,
          10
        )
      ).rejects.toThrow('persistent failure');
    });
  });
});
