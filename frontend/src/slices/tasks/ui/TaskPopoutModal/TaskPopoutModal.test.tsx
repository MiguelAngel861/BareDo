import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as taskState from '../../tasks.state.ts';
import type { Task } from '../../tasks.types.ts';
import { TaskPopoutModal } from './TaskPopoutModal.tsx';

describe('TaskPopoutModal component', () => {
  const mockTask: Task = {
    task_id: '42',
    title: 'Existing Task Title',
    description: 'Existing description',
    priority_id: 4,
    due_date: '2026-12-25',
    completed: false,
    created_at: '2026-10-10T00:00:00Z',
    updated_at: '2026-10-10T00:00:00Z',
    tags: [],
    subtasks: [],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    taskState.isFormModalOpenSignal.value = false;
    taskState.editingTaskSignal.value = null;
  });

  it('does not render when modal is closed', () => {
    const { container } = render(<TaskPopoutModal />);
    expect(container.querySelector('.task-form')).not.toBeInTheDocument();
  });

  it('renders create mode form when modal is open and editingTask is null', () => {
    taskState.isFormModalOpenSignal.value = true;
    render(<TaskPopoutModal />);

    expect(screen.getByRole('heading', { name: /create task/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create task/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^title/i)).toBeInTheDocument();
  });

  it('renders edit mode form with task values when editingTask is provided', () => {
    taskState.isFormModalOpenSignal.value = true;
    taskState.editingTaskSignal.value = mockTask;
    render(<TaskPopoutModal />);

    expect(screen.getByRole('heading', { name: /edit task/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /update task/i })).toBeInTheDocument();
    expect(screen.getByDisplayValue('Existing Task Title')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Existing description')).toBeInTheDocument();
  });

  it('calls closeFormModal when cancel button is clicked', () => {
    const closeSpy = vi.spyOn(taskState, 'closeFormModal');
    taskState.isFormModalOpenSignal.value = true;
    render(<TaskPopoutModal />);

    const cancelBtn = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelBtn);

    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it('submits valid task and calls saveTask', async () => {
    const saveSpy = vi.spyOn(taskState, 'saveTask').mockResolvedValue(undefined);
    taskState.isFormModalOpenSignal.value = true;
    render(<TaskPopoutModal />);

    const titleInput = screen.getByLabelText(/^title/i);
    fireEvent.input(titleInput, { target: { value: 'New Test Task' } });

    const submitBtn = screen.getByRole('button', { name: /create task/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Test Task',
          due_date: null,
        }),
        false,
        undefined
      );
    });
  });

  it('sends due_date as null when clearing due date in edit mode', async () => {
    const saveSpy = vi.spyOn(taskState, 'saveTask').mockResolvedValue(undefined);
    taskState.isFormModalOpenSignal.value = true;
    taskState.editingTaskSignal.value = mockTask;
    render(<TaskPopoutModal />);

    const dueDateInput = screen.getByLabelText(/due date/i);
    fireEvent.input(dueDateInput, { target: { value: '' } });

    const submitBtn = screen.getByRole('button', { name: /update task/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Existing Task Title',
          due_date: null,
        }),
        true,
        '42'
      );
    });
  });

  it('validates title and description via schema with 500-char description limit', () => {
    const saveSpy = vi.spyOn(taskState, 'saveTask').mockResolvedValue(undefined);
    taskState.isFormModalOpenSignal.value = true;
    render(<TaskPopoutModal />);

    const titleInput = screen.getByLabelText(/^title/i);
    const descriptionInput = screen.getByLabelText(/description/i);
    expect(descriptionInput).toHaveAttribute('maxlength', '500');

    fireEvent.input(titleInput, { target: { value: 'abc' } });
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));

    expect(screen.getByText('Title must be at least 5 characters')).toBeInTheDocument();
    expect(saveSpy).not.toHaveBeenCalled();

    fireEvent.input(titleInput, { target: { value: 'Valid Task Title' } });
    fireEvent.input(descriptionInput, { target: { value: 'x'.repeat(501) } });
    const form = titleInput.closest('form');
    expect(form).not.toBeNull();
    if (form) {
      fireEvent.submit(form);
    }

    expect(screen.getByText('Description must be 500 characters or less')).toBeInTheDocument();
    expect(saveSpy).not.toHaveBeenCalled();
  });

  it('resets create form fields and errors when reopened after cancel', () => {
    taskState.isFormModalOpenSignal.value = true;
    const { rerender } = render(<TaskPopoutModal />);

    fireEvent.input(screen.getByLabelText(/^title/i), { target: { value: 'abc' } });
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));
    expect(screen.getByText('Title must be at least 5 characters')).toBeInTheDocument();

    taskState.closeFormModal();
    rerender(<TaskPopoutModal />);
    taskState.openCreateModal();
    rerender(<TaskPopoutModal />);

    expect((screen.getByLabelText(/^title/i) as HTMLInputElement).value).toBe('');
    expect(screen.queryByText('Title must be at least 5 characters')).not.toBeInTheDocument();
  });
});
