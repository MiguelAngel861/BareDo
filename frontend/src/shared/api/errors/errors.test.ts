import { describe, expect, it } from 'vitest';
import { getErrorMessage, mapBackendError } from './errors.ts';

describe('getErrorMessage helper', () => {
  it('extracts error message from Error instances or returns fallback', () => {
    expect(getErrorMessage(new Error('Network disconnected'), 'Default fallback')).toBe(
      'Network disconnected'
    );
    expect(getErrorMessage('some error string', 'Default fallback')).toBe('Default fallback');
    expect(getErrorMessage(null, 'Default fallback')).toBe('Default fallback');
    expect(getErrorMessage(undefined)).toBe('An unexpected error occurred');
  });

  it('maps ky TimeoutError to a friendly message', () => {
    const err = new Error('Request timed out');
    err.name = 'TimeoutError';
    expect(getErrorMessage(err)).toBe('La solicitud tardó demasiado. Intenta de nuevo');
  });

  it('maps ky NetworkError to a friendly message', () => {
    const err = new Error('Failed to fetch');
    err.name = 'NetworkError';
    expect(getErrorMessage(err)).toBe('No se pudo conectar con el servidor. Intenta de nuevo');
  });
});

describe('mapBackendError', () => {
  it('maps CONFLICT preserving backend message without field errors', () => {
    const userConflict = mapBackendError({
      code: 'CONFLICT',
      message: 'Username already in use',
      status: 409,
    });
    expect(userConflict.title).toBe('Conflict');
    expect(userConflict.message).toBe('Username already in use');
    expect(userConflict.fieldErrors).toBeNull();

    const tagConflict = mapBackendError({
      code: 'CONFLICT',
      message: "Tag 'work' already exists",
      status: 409,
    });
    expect(tagConflict.message).toBe("Tag 'work' already exists");
  });

  it('maps VALIDATION_ERROR and extracts field errors', () => {
    const result = mapBackendError({
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      status: 422,
      details: {
        body_params: [
          { loc: ['body', 'username'], msg: 'ensure this value has at least 3 characters' },
          { loc: ['body', 'password'], msg: 'password too short' },
        ],
      },
    });

    expect(result.title).toBe('Validation error');
    expect(result.message).toBe('Please review the highlighted fields');
    expect(result.fieldErrors).toEqual({
      username: 'ensure this value has at least 3 characters',
      password: 'password too short',
    });
  });

  it('maps unknown codes to a generic friendly error', () => {
    const result = mapBackendError({ code: 'UNKNOWN_CODE', message: 'boom', status: 500 });

    expect(result.title).toBe('Error');
    expect(result.message).toBe('An unexpected error occurred');
    expect(result.fieldErrors).toBeNull();
  });

  it('maps INTERNAL_ERROR without leaking details', () => {
    const result = mapBackendError({
      code: 'INTERNAL_ERROR',
      message: 'Database error',
      status: 500,
      details: { query: 'SELECT * FROM users' },
    });

    expect(result.title).toBe('Internal error');
    expect(result.message).toBe('An internal error occurred. Please try again later');
    expect(result.fieldErrors).toBeNull();
  });
});
