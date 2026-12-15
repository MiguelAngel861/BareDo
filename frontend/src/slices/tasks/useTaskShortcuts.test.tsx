import { fireEvent, render } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { tasksApi } from './tasks.api.ts';
import { resetTasksState, selectedTaskIdSignal, tasksSignal } from './tasks.state.ts';
import { isAnyOverlayOpen, useTaskShortcuts } from './useTaskShortcuts.ts';

function Harness() {
  useTaskShortcuts();
  return null;
}

describe('useTaskShortcuts', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resetTasksState();
    tasksSignal.value = [
      {
        task_id: '1',
        title: 'Shortcut task',
        description: null,
        priority_id: 3,
        due_date: null,
        completed: false,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
        tags: [],
        subtasks: [],
      },
    ];
    selectedTaskIdSignal.value = '1';
  });

  it('triggers toggle shortcut when no overlay or combobox is active', () => {
    const [task] = tasksSignal.value;
    expect(task).toBeDefined();
    const patchSpy = vi.spyOn(tasksApi, 'patch').mockResolvedValue({
      ...(task as NonNullable<typeof task>),
      completed: true,
    });
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'x' });
    expect(patchSpy).toHaveBeenCalledWith('1', { completed: true });
  });

  it('detects open listbox overlays and ignores single-key shortcuts while dropdown is open', () => {
    const patchSpy = vi.spyOn(tasksApi, 'patch');
    const listbox = document.createElement('div');
    listbox.setAttribute('role', 'listbox');
    document.body.appendChild(listbox);

    try {
      expect(isAnyOverlayOpen()).toBe(true);
      render(<Harness />);
      fireEvent.keyDown(window, { key: 'x' });
      expect(patchSpy).not.toHaveBeenCalled();
    } finally {
      listbox.remove();
    }
    expect(isAnyOverlayOpen()).toBe(false);
  });

  it('ignores shortcuts originating from combobox targets', () => {
    const patchSpy = vi.spyOn(tasksApi, 'patch');
    const combo = document.createElement('div');
    combo.setAttribute('role', 'combobox');
    document.body.appendChild(combo);

    try {
      render(<Harness />);
      fireEvent.keyDown(combo, { key: 'x' });
      expect(patchSpy).not.toHaveBeenCalled();
    } finally {
      combo.remove();
    }
  });
});
