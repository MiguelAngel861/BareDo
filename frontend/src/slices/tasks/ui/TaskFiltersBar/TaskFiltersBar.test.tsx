import { fireEvent, render, screen } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as taskState from '../../tasks.state.ts';
import { TaskFiltersBar } from './TaskFiltersBar.tsx';

describe('TaskFiltersBar component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    taskState.filtersSignal.value = {
      completed: undefined,
      priority_id: undefined,
      tag_ids: undefined,
      title: '',
    };
  });

  it('updates search query when input changes', () => {
    vi.useFakeTimers();
    try {
      const setSearchSpy = vi.spyOn(taskState, 'setSearch').mockImplementation(() => {});
      render(<TaskFiltersBar />);

      const searchInput = screen.getByRole('searchbox');
      fireEvent.input(searchInput, { target: { value: 'deploy' } });

      vi.advanceTimersByTime(350);
      expect(setSearchSpy).toHaveBeenCalledWith('deploy');
    } finally {
      vi.useRealTimers();
    }
  });

  it('updates status filter when status dropdown changes', () => {
    const setFilterSpy = vi.spyOn(taskState, 'setFilter').mockImplementation(() => {});
    render(<TaskFiltersBar />);

    const statusDropdown = screen.getByLabelText('Filter by status');
    fireEvent.click(statusDropdown);

    const completedOption = screen.getByRole('option', { name: 'Completed' });
    fireEvent.click(completedOption);

    expect(setFilterSpy).toHaveBeenCalledWith('completed', true);
  });
});
