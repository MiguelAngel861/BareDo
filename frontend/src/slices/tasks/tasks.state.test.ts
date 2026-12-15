import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toastsSignal } from '@/shared/ui/Toast/toast.state.ts';
import { tasksApi } from './tasks.api.ts';
import {
  addSubtaskAction,
  clearFilters,
  deleteSubtaskAction,
  deletingTaskSignal,
  editingTaskSignal,
  executeDeleteTask,
  executeEmptyTrash,
  executePermanentDeleteTask,
  isLoadingTasksSignal,
  loadTasks,
  loadTrashTasks,
  paginationSignal,
  permanentDeletingTaskSignal,
  requestDeleteTask,
  restoreTaskAction,
  selectedTaskIdSignal,
  selectNextTask,
  selectPrevTask,
  setFilters,
  tasksSignal,
  toggleSubtaskAction,
  toggleTaskComplete,
  toggleTaskWithToast,
  trashCountSignal,
  trashErrorSignal,
  trashTasksSignal,
  viewingTaskSignal,
} from './tasks.state.ts';
import type { Subtask, Task } from './tasks.types.ts';

describe('tasks.state optimistic updates & rollback', () => {
  const sampleTask: Task = {
    task_id: 'task-123',
    title: 'Code review for PR #42',
    description: 'Ensure tests pass',
    completed: false,
    priority_id: 1,
    due_date: null,
    created_at: '2026-10-12T00:00:00Z',
    updated_at: '2026-10-12T00:00:00Z',
    tags: [],
    subtasks: [],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(tasksApi, 'getTrashCount').mockResolvedValue({ count: 0 });
    vi.spyOn(tasksApi, 'list').mockResolvedValue({
      tasks: [],
      meta: {
        page: 1,
        per_page: 5,
        total_pages: 1,
        total_items: 0,
        has_prev: false,
        has_next: false,
      },
    });
    tasksSignal.value = [sampleTask];
    paginationSignal.value = {
      page: 1,
      per_page: 5,
      total_pages: 1,
      total_items: 1,
      has_prev: false,
      has_next: false,
    };
    deletingTaskSignal.value = null;
    viewingTaskSignal.value = null;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('toggleTaskComplete', () => {
    it('optimistically updates task.completed immediately and retains on API success', async () => {
      vi.spyOn(tasksApi, 'patch').mockResolvedValue({
        ...sampleTask,
        completed: true,
      });

      const togglePromise = toggleTaskComplete(sampleTask);

      // Check immediate 0ms optimistic update
      expect(tasksSignal.value[0]?.completed).toBe(true);

      await togglePromise;

      // Status remains completed after server confirms
      expect(tasksSignal.value[0]?.completed).toBe(true);
      expect(tasksApi.patch).toHaveBeenCalledWith('task-123', { completed: true });
    });

    it('rolls back to previous status on network failure', async () => {
      vi.spyOn(tasksApi, 'patch').mockRejectedValue(new Error('Network timeout'));

      const togglePromise = toggleTaskComplete(sampleTask);

      // At 0ms it is optimistically toggled
      expect(tasksSignal.value[0]?.completed).toBe(true);

      await expect(togglePromise).rejects.toThrow('Network timeout');

      // Rollback to original status: false
      expect(tasksSignal.value[0]?.completed).toBe(false);
    });

    it('optimistically updates viewingTaskSignal if the task is currently open in preview', async () => {
      viewingTaskSignal.value = { ...sampleTask };
      vi.spyOn(tasksApi, 'patch').mockRejectedValue(new Error('Server error'));

      const togglePromise = toggleTaskComplete(sampleTask);
      expect(viewingTaskSignal.value?.completed).toBe(true);

      await expect(togglePromise).rejects.toThrow('Server error');

      // Rolled back
      expect(viewingTaskSignal.value?.completed).toBe(false);
    });
  });

  describe('executeDeleteTask', () => {
    it('optimistically removes task from tasksSignal immediately', async () => {
      requestDeleteTask(sampleTask);
      vi.spyOn(tasksApi, 'delete').mockResolvedValue(new Response());
      vi.spyOn(tasksApi, 'list').mockResolvedValue({
        tasks: [],
        meta: {
          page: 1,
          per_page: 5,
          total_pages: 0,
          total_items: 0,
          has_prev: false,
          has_next: false,
        },
      });

      const deletePromise = executeDeleteTask();

      // Immediate optimistic removal at 0ms
      expect(tasksSignal.value).toEqual([]);
      expect(deletingTaskSignal.value).toBeNull();
      expect(paginationSignal.value.total_items).toBe(0);

      await deletePromise;

      expect(tasksApi.delete).toHaveBeenCalledWith('task-123');
    });

    it('rolls back and restores task in tasksSignal if deletion fails on server', async () => {
      requestDeleteTask(sampleTask);
      vi.spyOn(tasksApi, 'delete').mockRejectedValue(new Error('Database lock'));

      const deletePromise = executeDeleteTask();

      // Instantly removed
      expect(tasksSignal.value).toHaveLength(0);

      await expect(deletePromise).rejects.toThrow('Database lock');

      // Rolled back to previous state
      expect(tasksSignal.value).toHaveLength(1);
      expect(tasksSignal.value[0]?.task_id).toBe('task-123');
      expect(paginationSignal.value.total_items).toBe(1);
    });
  });

  describe('Vim navigation selectNextTask & selectPrevTask', () => {
    const taskA = { ...sampleTask, task_id: 'task-a', title: 'Task A' };
    const taskB = { ...sampleTask, task_id: 'task-b', title: 'Task B' };
    const taskC = { ...sampleTask, task_id: 'task-c', title: 'Task C' };

    beforeEach(() => {
      tasksSignal.value = [taskA, taskB, taskC];
      selectedTaskIdSignal.value = 'task-a';
    });

    it('cycles forward through tasks with selectNextTask', () => {
      selectNextTask();
      expect(selectedTaskIdSignal.value).toBe('task-b');

      selectNextTask();
      expect(selectedTaskIdSignal.value).toBe('task-c');

      // Wrap around to first task
      selectNextTask();
      expect(selectedTaskIdSignal.value).toBe('task-a');
    });

    it('cycles backward through tasks with selectPrevTask', () => {
      // From task-a backwards wraps around to last task
      selectPrevTask();
      expect(selectedTaskIdSignal.value).toBe('task-c');

      selectPrevTask();
      expect(selectedTaskIdSignal.value).toBe('task-b');

      selectPrevTask();
      expect(selectedTaskIdSignal.value).toBe('task-a');
    });
  });

  describe('Trash state actions', () => {
    const trashedTask: Task = {
      ...sampleTask,
      task_id: 'trashed-1',
      title: 'Trashed Task',
      deleted_at: '2026-10-12T10:00:00Z',
    };

    it('loadTrashTasks loads discarded tasks and sets count', async () => {
      vi.spyOn(tasksApi, 'listTrash').mockResolvedValue({
        tasks: [trashedTask],
        meta: {
          page: 1,
          per_page: 10,
          total_pages: 1,
          total_items: 1,
          has_prev: false,
          has_next: false,
        },
      });

      await loadTrashTasks(1);

      expect(trashTasksSignal.value).toHaveLength(1);
      expect(trashCountSignal.value).toBe(1);
    });

    it('restoreTaskAction restores task and updates state', async () => {
      trashTasksSignal.value = [trashedTask];
      trashCountSignal.value = 1;

      vi.spyOn(tasksApi, 'restore').mockResolvedValue({
        ...trashedTask,
        deleted_at: null,
      });
      vi.spyOn(tasksApi, 'list').mockResolvedValue({
        tasks: [trashedTask],
        meta: {
          page: 1,
          per_page: 5,
          total_pages: 1,
          total_items: 1,
          has_prev: false,
          has_next: false,
        },
      });

      await restoreTaskAction(trashedTask);

      expect(trashTasksSignal.value).toHaveLength(0);
      expect(trashCountSignal.value).toBe(0);
    });

    it('executePermanentDeleteTask purges task and updates state', async () => {
      trashTasksSignal.value = [trashedTask];
      trashCountSignal.value = 1;
      permanentDeletingTaskSignal.value = trashedTask;

      vi.spyOn(tasksApi, 'permanentDelete').mockResolvedValue(new Response());

      await executePermanentDeleteTask();

      expect(trashTasksSignal.value).toHaveLength(0);
      expect(trashCountSignal.value).toBe(0);
    });

    it('executeEmptyTrash empties trash and resets count', async () => {
      trashTasksSignal.value = [trashedTask];
      trashCountSignal.value = 1;

      vi.spyOn(tasksApi, 'emptyTrash').mockResolvedValue(new Response());

      await executeEmptyTrash();

      expect(trashTasksSignal.value).toHaveLength(0);
      expect(trashCountSignal.value).toBe(0);
    });
  });

  describe('subtask actions', () => {
    const mockSubtask: Subtask = {
      subtask_id: 'sub-1',
      task_id: 'task-123',
      title: 'First subtask',
      completed: false,
      created_at: '2026-10-12T00:00:00Z',
    };

    it('addSubtaskAction creates subtask and updates task in state', async () => {
      vi.spyOn(tasksApi, 'createSubtask').mockResolvedValue(mockSubtask);

      const result = await addSubtaskAction('task-123', 'First subtask');

      expect(result).toEqual(mockSubtask);
      expect(tasksSignal.value[0]?.subtasks).toHaveLength(1);
      expect(tasksSignal.value[0]?.subtasks[0]?.title).toBe('First subtask');
    });

    it('toggleSubtaskAction optimistically toggles status and handles rollback on error', async () => {
      tasksSignal.value = [{ ...sampleTask, subtasks: [mockSubtask] }];
      viewingTaskSignal.value = { ...sampleTask, subtasks: [mockSubtask] };

      vi.spyOn(tasksApi, 'updateSubtask').mockRejectedValue(new Error('Network error'));

      const pending = toggleSubtaskAction('task-123', mockSubtask);

      expect(tasksSignal.value[0]?.subtasks[0]?.completed).toBe(true);
      expect(viewingTaskSignal.value?.subtasks[0]?.completed).toBe(true);

      await expect(pending).rejects.toThrow('Network error');

      // Verify rollback occurred
      expect(tasksSignal.value[0]?.subtasks[0]?.completed).toBe(false);
      expect(viewingTaskSignal.value?.subtasks[0]?.completed).toBe(false);
    });

    it('deleteSubtaskAction removes subtask from task and rolls back on error', async () => {
      tasksSignal.value = [{ ...sampleTask, subtasks: [mockSubtask] }];
      viewingTaskSignal.value = { ...sampleTask, subtasks: [mockSubtask] };
      editingTaskSignal.value = { ...sampleTask, subtasks: [mockSubtask] };

      vi.spyOn(tasksApi, 'deleteSubtask').mockRejectedValueOnce(new Error('Delete failed'));

      const pending = deleteSubtaskAction('task-123', 'sub-1');

      expect(tasksSignal.value[0]?.subtasks).toHaveLength(0);
      expect(viewingTaskSignal.value?.subtasks).toHaveLength(0);
      expect(editingTaskSignal.value?.subtasks).toHaveLength(0);

      await expect(pending).rejects.toThrow('Delete failed');

      expect(tasksSignal.value[0]?.subtasks).toEqual([mockSubtask]);
      expect(viewingTaskSignal.value?.subtasks).toEqual([mockSubtask]);
      expect(editingTaskSignal.value?.subtasks).toEqual([mockSubtask]);

      vi.spyOn(tasksApi, 'deleteSubtask').mockResolvedValueOnce(new Response());

      await deleteSubtaskAction('task-123', 'sub-1');

      expect(tasksSignal.value[0]?.subtasks).toHaveLength(0);
      expect(viewingTaskSignal.value?.subtasks).toHaveLength(0);
      expect(editingTaskSignal.value?.subtasks).toHaveLength(0);
    });
  });

  it('loadTasks shows a toast and keeps previous tasks when the API fails', async () => {
    const before = toastsSignal.value.length;
    vi.spyOn(tasksApi, 'list').mockRejectedValue(new Error('Failed to fetch'));

    await loadTasks();

    expect(isLoadingTasksSignal.value).toBe(false);
    // Las tareas previas se mantienen
    expect(tasksSignal.value).toHaveLength(1);
    const toasts = toastsSignal.value.slice(before);
    expect(toasts.length).toBe(1);
    expect(toasts[0]?.type).toBe('error');
  });

  it('loadTasks does not fetch trash count redundantly and ignores stale responses', async () => {
    let resolveFirst!: (val: Awaited<ReturnType<typeof tasksApi.list>>) => void;
    let resolveSecond!: (val: Awaited<ReturnType<typeof tasksApi.list>>) => void;

    vi.spyOn(tasksApi, 'list')
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve;
          })
      );

    const firstCall = loadTasks();
    const secondCall = loadTasks();

    resolveSecond({
      tasks: [{ ...sampleTask, task_id: 'page-3', title: 'Page 3 task' }],
      meta: {
        page: 3,
        per_page: 5,
        total_pages: 5,
        total_items: 23,
        has_prev: true,
        has_next: true,
      },
    });
    await secondCall;

    resolveFirst({
      tasks: [{ ...sampleTask, task_id: 'page-2', title: 'Stale page 2 task' }],
      meta: {
        page: 2,
        per_page: 5,
        total_pages: 5,
        total_items: 23,
        has_prev: true,
        has_next: true,
      },
    });
    await firstCall;

    expect(tasksSignal.value[0]?.task_id).toBe('page-3');
    expect(paginationSignal.value.page).toBe(3);
    expect(tasksApi.getTrashCount).not.toHaveBeenCalled();
  });

  it('clearFilters and setFilters trigger a single loadTasks call', () => {
    const listSpy = vi.spyOn(tasksApi, 'list');
    listSpy.mockClear();

    setFilters({ title: 'bug', completed: true, priority_id: 5 });
    expect(listSpy).toHaveBeenCalledTimes(1);

    clearFilters();
    expect(listSpy).toHaveBeenCalledTimes(2);
    expect(listSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        title: '',
        completed: undefined,
        priority_id: undefined,
        tag_ids: undefined,
      })
    );
  });

  it('toggleTaskWithToast shows success or error toast', async () => {
    const before = toastsSignal.value.length;
    vi.spyOn(tasksApi, 'patch').mockResolvedValueOnce({ ...sampleTask, completed: true });
    await toggleTaskWithToast(sampleTask);

    vi.spyOn(tasksApi, 'patch').mockRejectedValueOnce(new Error('fail'));
    await toggleTaskWithToast(sampleTask);

    const added = toastsSignal.value.slice(before);
    expect(added.map((t) => [t.type, t.message])).toEqual([
      ['success', 'Task marked as completed'],
      ['error', 'Failed to update status'],
    ]);
  });

  it('syncs editingTaskSignal on subtask add/toggle/delete and reports loadTrashTasks error', async () => {
    const sub: Subtask = {
      subtask_id: 's1',
      task_id: 'task-123',
      title: 'Edit sub',
      completed: false,
      created_at: '2026-10-12T00:00:00Z',
    };
    editingTaskSignal.value = { ...sampleTask, subtasks: [] };
    vi.spyOn(tasksApi, 'createSubtask').mockResolvedValueOnce(sub);
    await addSubtaskAction('task-123', 'Edit sub');
    expect(editingTaskSignal.value?.subtasks).toHaveLength(1);

    vi.spyOn(tasksApi, 'updateSubtask').mockResolvedValueOnce({ ...sub, completed: true });
    await toggleSubtaskAction('task-123', sub);
    expect(editingTaskSignal.value?.subtasks[0]?.completed).toBe(true);

    vi.spyOn(tasksApi, 'deleteSubtask').mockResolvedValueOnce(new Response());
    await deleteSubtaskAction('task-123', 's1');
    expect(editingTaskSignal.value?.subtasks).toHaveLength(0);

    const before = toastsSignal.value.length;
    vi.spyOn(tasksApi, 'listTrash').mockRejectedValueOnce(new Error('Trash DB offline'));
    await loadTrashTasks(1);
    expect(trashErrorSignal.value).toBe('Trash DB offline');
    expect(toastsSignal.value.slice(before)[0]?.type).toBe('error');
  });
});
