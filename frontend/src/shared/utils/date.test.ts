import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime } from './date.ts';

describe('date formatting utils', () => {
  it('formats ISO date strings using local calendar date without shifting day across timezones', () => {
    const formatted = formatDate('2026-12-31T00:00:00Z');
    expect(formatted).toContain('31');
    expect(formatted).toContain('2026');
    expect(formatDate('2026-12-31')).toBe(formatted);
    expect(formatDate(null)).toBe('');
    expect(formatDate('invalid-date-value')).toBe('invalid-da');
  });

  it('formats datetimes and respects fallback', () => {
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime(undefined, '')).toBe('');
    expect(formatDateTime('not-a-date')).toBe('not-a-date');
    expect(formatDateTime('2026-10-12T14:30:00Z')).toContain('2026');
  });
});
