import { signal } from '@preact/signals';
import { getErrorMessage } from '@/shared/api/errors/index.ts';
import { showToast } from '@/shared/ui/Toast/toast.state.ts';
import { onTagMutation } from '@/slices/tags/tags.state.ts';
import { tasksApi } from './tasks.api.ts';
import type {
  PaginationMeta,
  Subtask,
  SubtaskId,
  Task,
  TaskCreate,
  TaskId,
  TaskListParams,
  TaskUpdate,
} from './tasks.types.ts';

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  per_page: 5,
  total_pages: 1,
  total_items: 0,
  has_prev: false,
  has_next: false,
};

const DEFAULT_FILTERS: Partial<TaskListParams> = {
  page: 1,
  per_page: 5,
  title: '',
  completed: undefined,
  priority_id: undefined,
  tag_ids: undefined,
};

const DEFAULT_TRASH_PAGINATION: PaginationMeta = {
  page: 1,
  per_page: 10,
  total_pages: 1,
  total_items: 0,
  has_prev: false,
  has_next: false,
};

export const tasksSignal = signal<Task[]>([]);
export const isLoadingTasksSignal = signal<boolean>(false);
export const paginationSignal = signal<PaginationMeta>({ ...DEFAULT_PAGINATION });
export const filtersSignal = signal<Partial<TaskListParams>>({ ...DEFAULT_FILTERS });

export const editingTaskSignal = signal<Task | null>(null);
export const isFormModalOpenSignal = signal<boolean>(false);
export const deletingTaskSignal = signal<Task | null>(null);
export const viewingTaskSignal = signal<Task | null>(null);
export const isShortcutHelpModalOpenSignal = signal<boolean>(false);
export const selectedTaskIdSignal = signal<TaskId | null>(null);

export const trashTasksSignal = signal<Task[]>([]);
export const trashCountSignal = signal<number>(0);
export const trashErrorSignal = signal<string | null>(null);
export const isTrashModalOpenSignal = signal<boolean>(false);
export const isLoadingTrashSignal = signal<boolean>(false);
export const trashPaginationSignal = signal<PaginationMeta>({ ...DEFAULT_TRASH_PAGINATION });
export const permanentDeletingTaskSignal = signal<Task | null>(null);
export const isConfirmEmptyTrashOpenSignal = signal<boolean>(false);

export function resetTasksState(): void {
  tasksSignal.value = [];
  trashTasksSignal.value = [];
  trashCountSignal.value = 0;
  trashErrorSignal.value = null;
  filtersSignal.value = { ...DEFAULT_FILTERS };
  paginationSignal.value = { ...DEFAULT_PAGINATION };
  trashPaginationSignal.value = { ...DEFAULT_TRASH_PAGINATION };
  selectedTaskIdSignal.value = null;
  viewingTaskSignal.value = null;
  editingTaskSignal.value = null;
  deletingTaskSignal.value = null;
  isFormModalOpenSignal.value = false;
  isTrashModalOpenSignal.value = false;
  isShortcutHelpModalOpenSignal.value = false;
  permanentDeletingTaskSignal.value = null;
  isConfirmEmptyTrashOpenSignal.value = false;
}

onTagMutation((event) => {
  const mapTags =
    event.type === 'updated'
      ? (tags: Task['tags']) => tags.map((t) => (t.tag_id === event.tag.tag_id ? event.tag : t))
      : (tags: Task['tags']) => tags.filter((t) => t.tag_id !== event.tagId);

  tasksSignal.value = tasksSignal.value.map((task) => ({
    ...task,
    tags: mapTags(task.tags),
  }));
  trashTasksSignal.value = trashTasksSignal.value.map((task) => ({
    ...task,
    tags: mapTags(task.tags),
  }));
  if (viewingTaskSignal.value) {
    viewingTaskSignal.value = {
      ...viewingTaskSignal.value,
      tags: mapTags(viewingTaskSignal.value.tags),
    };
  }
  if (editingTaskSignal.value) {
    editingTaskSignal.value = {
      ...editingTaskSignal.value,
      tags: mapTags(editingTaskSignal.value.tags),
    };
  }

  if (event.type === 'deleted' && filtersSignal.value.tag_ids?.includes(event.tagId)) {
    const remaining = filtersSignal.value.tag_ids.filter((id) => id !== event.tagId);
    setFilters({ tag_ids: remaining.length > 0 ? remaining : undefined });
  }
});

export function selectNextTask(): void {
  const tasks = tasksSignal.value;
  if (tasks.length === 0) {
    selectedTaskIdSignal.value = null;
    return;
  }
  const currentIndex = tasks.findIndex(
    (t) => String(t.task_id) === String(selectedTaskIdSignal.value)
  );
  if (currentIndex === -1 || currentIndex >= tasks.length - 1) {
    selectedTaskIdSignal.value = tasks[0]?.task_id ?? null;
  } else {
    selectedTaskIdSignal.value = tasks[currentIndex + 1]?.task_id ?? null;
  }
}

export function selectPrevTask(): void {
  const tasks = tasksSignal.value;
  if (tasks.length === 0) {
    selectedTaskIdSignal.value = null;
    return;
  }
  const currentIndex = tasks.findIndex(
    (t) => String(t.task_id) === String(selectedTaskIdSignal.value)
  );
  if (currentIndex <= 0) {
    selectedTaskIdSignal.value = tasks[tasks.length - 1]?.task_id ?? null;
  } else {
    selectedTaskIdSignal.value = tasks[currentIndex - 1]?.task_id ?? null;
  }
}

export function openShortcutHelpModal(): void {
  isShortcutHelpModalOpenSignal.value = true;
}

export function closeShortcutHelpModal(): void {
  isShortcutHelpModalOpenSignal.value = false;
}

let loadTasksRequestId = 0;

export async function loadTasks(): Promise<void> {
  const requestId = ++loadTasksRequestId;
  isLoadingTasksSignal.value = true;
  try {
    const res = await tasksApi.list(filtersSignal.value);
    if (requestId !== loadTasksRequestId) {
      return;
    }
    tasksSignal.value = res.tasks;
    paginationSignal.value = res.meta;
    if (res.tasks.length > 0) {
      const stillExists = res.tasks.some(
        (t) => String(t.task_id) === String(selectedTaskIdSignal.value)
      );
      if (!stillExists) {
        selectedTaskIdSignal.value = res.tasks[0]?.task_id ?? null;
      }
    } else {
      selectedTaskIdSignal.value = null;
    }
  } catch (err) {
    if (requestId !== loadTasksRequestId) {
      return;
    }
    showToast(getErrorMessage(err, 'No se pudieron cargar las tareas'), 'error');
  } finally {
    if (requestId === loadTasksRequestId) {
      isLoadingTasksSignal.value = false;
    }
  }
}

export function setSearch(title: string): void {
  filtersSignal.value = {
    ...filtersSignal.value,
    title: title.trim() || undefined,
    page: 1,
  };
  loadTasks();
}

export function setFilters(partial: Partial<TaskListParams>): void {
  filtersSignal.value = {
    ...filtersSignal.value,
    ...partial,
    page: 1,
  };
  loadTasks();
}

export function setFilter<K extends keyof TaskListParams>(key: K, value: TaskListParams[K]): void {
  setFilters({ [key]: value });
}

export function clearFilters(): void {
  filtersSignal.value = { ...DEFAULT_FILTERS };
  loadTasks();
}

export function changePage(page: number): void {
  if (page < 1 || page > paginationSignal.value.total_pages) {
    return;
  }
  filtersSignal.value = {
    ...filtersSignal.value,
    page,
  };
  loadTasks();
}

export async function toggleTaskComplete(task: Task): Promise<boolean> {
  const previousStatus = task.completed;
  const newStatus = !previousStatus;

  // 1. Optimistic update (0ms immediate feedback)
  tasksSignal.value = tasksSignal.value.map((t) =>
    t.task_id === task.task_id ? { ...t, completed: newStatus } : t
  );
  if (viewingTaskSignal.value?.task_id === task.task_id) {
    viewingTaskSignal.value = { ...viewingTaskSignal.value, completed: newStatus };
  }

  try {
    await tasksApi.patch(task.task_id, { completed: newStatus });
    if (filtersSignal.value.completed !== undefined) {
      loadTasks();
    }
    return newStatus;
  } catch (err) {
    // 2. Rollback on failure
    tasksSignal.value = tasksSignal.value.map((t) =>
      t.task_id === task.task_id ? { ...t, completed: previousStatus } : t
    );
    if (viewingTaskSignal.value?.task_id === task.task_id) {
      viewingTaskSignal.value = { ...viewingTaskSignal.value, completed: previousStatus };
    }
    throw err;
  }
}

export async function toggleTaskWithToast(task: Task): Promise<void> {
  try {
    const isCompleted = await toggleTaskComplete(task);
    showToast(isCompleted ? 'Task marked as completed' : 'Task marked as pending', 'success');
  } catch {
    showToast('Failed to update status', 'error');
  }
}

export function openCreateModal(): void {
  viewingTaskSignal.value = null;
  editingTaskSignal.value = null;
  isFormModalOpenSignal.value = true;
}

export function openEditModal(task: Task): void {
  viewingTaskSignal.value = null;
  editingTaskSignal.value = task;
  isFormModalOpenSignal.value = true;
}

export function closeFormModal(): void {
  isFormModalOpenSignal.value = false;
  editingTaskSignal.value = null;
}

export function openViewModal(task: Task): void {
  viewingTaskSignal.value = task;
}

export function closeViewModal(): void {
  viewingTaskSignal.value = null;
}

export function requestDeleteTask(task: Task): void {
  deletingTaskSignal.value = task;
}

export function cancelDeleteTask(): void {
  deletingTaskSignal.value = null;
}

export async function executeDeleteTask(): Promise<void> {
  const task = deletingTaskSignal.value;
  if (!task) {
    return;
  }

  // Preserve previous state for potential rollback
  const previousTasks = [...tasksSignal.value];
  const previousPagination = { ...paginationSignal.value };

  // 1. Optimistic removal (0ms immediate feedback)
  deletingTaskSignal.value = null;
  if (viewingTaskSignal.value?.task_id === task.task_id) {
    viewingTaskSignal.value = null;
  }
  tasksSignal.value = previousTasks.filter((t) => t.task_id !== task.task_id);
  paginationSignal.value = {
    ...previousPagination,
    total_items: Math.max(0, previousPagination.total_items - 1),
  };

  try {
    await tasksApi.delete(task.task_id);
    fetchTrashCount();
    if (tasksSignal.value.length === 0 && (filtersSignal.value.page ?? 1) > 1) {
      filtersSignal.value = {
        ...filtersSignal.value,
        page: (filtersSignal.value.page ?? 1) - 1,
      };
    }
    // Silent refresh to align pagination metadata if needed
    loadTasks();
  } catch (err) {
    // 2. Rollback on failure
    tasksSignal.value = previousTasks;
    paginationSignal.value = previousPagination;
    throw err;
  }
}

export async function saveTask(
  data: TaskCreate | TaskUpdate,
  isEditing: boolean,
  taskId?: TaskId
): Promise<void> {
  if (isEditing && taskId) {
    await tasksApi.patch(taskId, data as TaskUpdate);
  } else {
    await tasksApi.create(data as TaskCreate);
  }
  closeFormModal();
  loadTasks();
}

export async function fetchTrashCount(): Promise<void> {
  try {
    const res = await tasksApi.getTrashCount();
    trashCountSignal.value = res.count;
  } catch {
    // Keep existing count on error
  }
}

let loadTrashRequestId = 0;

export async function loadTrashTasks(page = 1): Promise<void> {
  const requestId = ++loadTrashRequestId;
  isLoadingTrashSignal.value = true;
  trashErrorSignal.value = null;
  try {
    const res = await tasksApi.listTrash({ page, per_page: 10 });
    if (requestId !== loadTrashRequestId) {
      return;
    }
    trashTasksSignal.value = res.tasks;
    trashPaginationSignal.value = res.meta;
    trashCountSignal.value = res.meta.total_items;
  } catch (err) {
    if (requestId !== loadTrashRequestId) {
      return;
    }
    const message = getErrorMessage(err, 'Failed to load trash');
    trashErrorSignal.value = message;
    showToast(message, 'error');
  } finally {
    if (requestId === loadTrashRequestId) {
      isLoadingTrashSignal.value = false;
    }
  }
}

export function openTrashModal(): void {
  isTrashModalOpenSignal.value = true;
  loadTrashTasks(1);
}

export function closeTrashModal(): void {
  isTrashModalOpenSignal.value = false;
  permanentDeletingTaskSignal.value = null;
  isConfirmEmptyTrashOpenSignal.value = false;
}

export async function restoreTaskAction(task: Task): Promise<void> {
  await tasksApi.restore(task.task_id);
  trashTasksSignal.value = trashTasksSignal.value.filter((t) => t.task_id !== task.task_id);
  trashCountSignal.value = Math.max(0, trashCountSignal.value - 1);
  loadTasks();
  if (trashTasksSignal.value.length === 0 && trashPaginationSignal.value.page > 1) {
    loadTrashTasks(trashPaginationSignal.value.page - 1);
  }
}

export function requestPermanentDeleteTask(task: Task): void {
  permanentDeletingTaskSignal.value = task;
}

export function cancelPermanentDeleteTask(): void {
  permanentDeletingTaskSignal.value = null;
}

export async function executePermanentDeleteTask(): Promise<void> {
  const task = permanentDeletingTaskSignal.value;
  if (!task) {
    return;
  }
  permanentDeletingTaskSignal.value = null;

  await tasksApi.permanentDelete(task.task_id);
  trashTasksSignal.value = trashTasksSignal.value.filter((t) => t.task_id !== task.task_id);
  trashCountSignal.value = Math.max(0, trashCountSignal.value - 1);
  if (trashTasksSignal.value.length === 0 && trashPaginationSignal.value.page > 1) {
    loadTrashTasks(trashPaginationSignal.value.page - 1);
  }
}

export function requestEmptyTrash(): void {
  isConfirmEmptyTrashOpenSignal.value = true;
}

export function cancelEmptyTrash(): void {
  isConfirmEmptyTrashOpenSignal.value = false;
}

export async function executeEmptyTrash(): Promise<void> {
  isConfirmEmptyTrashOpenSignal.value = false;
  await tasksApi.emptyTrash();
  trashTasksSignal.value = [];
  trashCountSignal.value = 0;
  trashPaginationSignal.value = { ...DEFAULT_TRASH_PAGINATION };
}

export async function addSubtaskAction(taskId: TaskId, title: string): Promise<Subtask | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    return null;
  }
  const created = await tasksApi.createSubtask(taskId, { title: cleanTitle, completed: false });
  const appendSubtask = (subtasks?: Subtask[]) => [...(subtasks || []), created];
  tasksSignal.value = tasksSignal.value.map((t) =>
    t.task_id === taskId ? { ...t, subtasks: appendSubtask(t.subtasks) } : t
  );
  if (viewingTaskSignal.value?.task_id === taskId) {
    viewingTaskSignal.value = {
      ...viewingTaskSignal.value,
      subtasks: appendSubtask(viewingTaskSignal.value.subtasks),
    };
  }
  if (editingTaskSignal.value?.task_id === taskId) {
    editingTaskSignal.value = {
      ...editingTaskSignal.value,
      subtasks: appendSubtask(editingTaskSignal.value.subtasks),
    };
  }
  return created;
}

export async function toggleSubtaskAction(taskId: TaskId, subtask: Subtask): Promise<void> {
  const newStatus = !subtask.completed;
  const updateList = (subtasks: Subtask[]) =>
    subtasks.map((s) => (s.subtask_id === subtask.subtask_id ? { ...s, completed: newStatus } : s));

  tasksSignal.value = tasksSignal.value.map((t) =>
    t.task_id === taskId ? { ...t, subtasks: updateList(t.subtasks || []) } : t
  );
  if (viewingTaskSignal.value?.task_id === taskId) {
    viewingTaskSignal.value = {
      ...viewingTaskSignal.value,
      subtasks: updateList(viewingTaskSignal.value.subtasks || []),
    };
  }
  if (editingTaskSignal.value?.task_id === taskId) {
    editingTaskSignal.value = {
      ...editingTaskSignal.value,
      subtasks: updateList(editingTaskSignal.value.subtasks || []),
    };
  }

  try {
    await tasksApi.updateSubtask(taskId, subtask.subtask_id, { completed: newStatus });
  } catch (err) {
    const rollbackList = (subtasks: Subtask[]) =>
      subtasks.map((s) =>
        s.subtask_id === subtask.subtask_id ? { ...s, completed: subtask.completed } : s
      );
    tasksSignal.value = tasksSignal.value.map((t) =>
      t.task_id === taskId ? { ...t, subtasks: rollbackList(t.subtasks || []) } : t
    );
    if (viewingTaskSignal.value?.task_id === taskId) {
      viewingTaskSignal.value = {
        ...viewingTaskSignal.value,
        subtasks: rollbackList(viewingTaskSignal.value.subtasks || []),
      };
    }
    if (editingTaskSignal.value?.task_id === taskId) {
      editingTaskSignal.value = {
        ...editingTaskSignal.value,
        subtasks: rollbackList(editingTaskSignal.value.subtasks || []),
      };
    }
    throw err;
  }
}

export async function deleteSubtaskAction(taskId: TaskId, subtaskId: SubtaskId): Promise<void> {
  const previousViewing = viewingTaskSignal.value;
  const previousEditing = editingTaskSignal.value;
  const previousTasks = [...tasksSignal.value];

  const filterList = (subtasks: Subtask[]) => subtasks.filter((s) => s.subtask_id !== subtaskId);

  tasksSignal.value = tasksSignal.value.map((t) =>
    t.task_id === taskId ? { ...t, subtasks: filterList(t.subtasks || []) } : t
  );
  if (viewingTaskSignal.value?.task_id === taskId) {
    viewingTaskSignal.value = {
      ...viewingTaskSignal.value,
      subtasks: filterList(viewingTaskSignal.value.subtasks || []),
    };
  }
  if (editingTaskSignal.value?.task_id === taskId) {
    editingTaskSignal.value = {
      ...editingTaskSignal.value,
      subtasks: filterList(editingTaskSignal.value.subtasks || []),
    };
  }

  try {
    await tasksApi.deleteSubtask(taskId, subtaskId);
  } catch (err) {
    tasksSignal.value = previousTasks;
    viewingTaskSignal.value = previousViewing;
    editingTaskSignal.value = previousEditing;
    throw err;
  }
}
