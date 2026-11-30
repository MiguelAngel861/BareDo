import { describe, expect, it, vi } from 'vitest';
import {
  getPriorityBadgeVariant,
  getPriorityDescription,
  getPriorityLabel,
  prioritiesSignal,
} from './priorities.state.ts';

describe('priorities.state helpers', () => {
  it('returns default priority label if not found or correct name if found', () => {
    expect(getPriorityLabel(1)).toBe('Low');
    expect(getPriorityLabel(5)).toBe('High');
    expect(getPriorityLabel(999)).toBe('Priority 999');
  });

  it('returns description from prioritiesSignal or empty string', () => {
    prioritiesSignal.value = [
      { priority_id: 1, name: 'Low', level: 1, description: 'Low priority description' },
    ];
    expect(getPriorityDescription(1)).toBe('Low priority description');
    expect(getPriorityDescription(2)).toBe('');
  });

  it('maps priority ID to appropriate badge variant', () => {
    expect(getPriorityBadgeVariant(5)).toBe('danger');
    expect(getPriorityBadgeVariant(4)).toBe('solid');
    expect(getPriorityBadgeVariant(3)).toBe('outline');
    expect(getPriorityBadgeVariant(2)).toBe('default');
    expect(getPriorityBadgeVariant(1)).toBe('default');
  });

  it('fetchPriorities updates signals on successful response', async () => {
    const { prioritiesApi } = await import('./priorities.api.ts');
    const { fetchPriorities } = await import('./priorities.state.ts');

    const mockPriorities = [{ priority_id: 1, name: 'Urgent', level: 1, description: 'Do it now' }];
    vi.spyOn(prioritiesApi, 'list').mockResolvedValueOnce({ priorities: mockPriorities });

    await fetchPriorities();

    expect(prioritiesSignal.value).toEqual(mockPriorities);
    expect(getPriorityDescription(1)).toBe('Do it now');
  });

  it('fetchPriorities keeps current priorities on error and reports error via signal and toast', async () => {
    const { toastsSignal } = await import('@/shared/ui/Toast/toast.state.ts');
    const { prioritiesApi } = await import('./priorities.api.ts');
    const { fetchPriorities, prioritiesErrorSignal, prioritiesSignal } = await import(
      './priorities.state.ts'
    );

    const before = toastsSignal.value.length;
    const currentPriorities = [...prioritiesSignal.value];
    vi.spyOn(prioritiesApi, 'list').mockRejectedValueOnce(new Error('Network failure'));

    await fetchPriorities();

    expect(prioritiesSignal.value).toEqual(currentPriorities);
    expect(prioritiesErrorSignal.value).toBe('Network failure');
    const added = toastsSignal.value.slice(before);
    expect(added).toHaveLength(1);
    expect(added[0]?.type).toBe('error');
  });
});
