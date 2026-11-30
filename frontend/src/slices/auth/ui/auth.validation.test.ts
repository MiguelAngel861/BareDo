import { describe, expect, it } from 'vitest';
import { validatePasswordField, validateUsernameField } from './auth.validation.ts';

describe('auth.validation', () => {
  describe('validateUsernameField', () => {
    it('returns null for valid usernames', () => {
      expect(validateUsernameField('alex')).toBeNull();
      expect(validateUsernameField('valid_user123')).toBeNull();
    });

    it('returns error when username is empty or too short', () => {
      expect(validateUsernameField('')).toBe('Username is required');
      expect(validateUsernameField('ab')).toBe('Username must be at least 3 characters');
    });

    it('returns error when username is too long', () => {
      expect(validateUsernameField('a'.repeat(51))).toBe('Username must be 50 characters or less');
    });
  });

  describe('validatePasswordField', () => {
    it('returns null for valid (complex) passwords', () => {
      expect(validatePasswordField('Password123!')).toBeNull();
      expect(validatePasswordField('Abcdef1@')).toBeNull();
    });

    it('returns error when password is empty or too short', () => {
      expect(validatePasswordField('')).toBe('Password is required');
      expect(validatePasswordField('short')).toBe('Password must be at least 8 characters');
    });

    it('returns error when password is too long', () => {
      expect(validatePasswordField('a'.repeat(129))).toBe(
        'Password must be 128 characters or less'
      );
    });

    it('rejects weak passwords that the backend would reject with 422', () => {
      expect(validatePasswordField('password123')).toBe(
        'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)'
      );
      expect(validatePasswordField('Password123')).toBe(
        'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)'
      );
      expect(validatePasswordField('Password!')).toBe(
        'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)'
      );
    });

    it('skips complexity check when requireComplexity is false (login)', () => {
      expect(validatePasswordField('password123', false)).toBeNull();
      expect(validatePasswordField('short', false)).toBe('Password must be at least 8 characters');
      expect(validatePasswordField('a'.repeat(129), false)).toBe(
        'Password must be 128 characters or less'
      );
    });
  });
});
