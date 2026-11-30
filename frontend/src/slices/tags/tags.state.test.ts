import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toastsSignal } from '@/shared/ui/Toast/toast.state.ts';
import { tasksApi } from '@/slices/tasks/tasks.api.ts';
import { filtersSignal, tasksSignal } from '@/slices/tasks/tasks.state.ts';
import { tagsApi } from './tags.api.ts';
import {
  deleteTagState,
  fetchTags,
  findOrCreateTag,
  normalizeTagName,
  tagsErrorSignal,
  tagsSignal,
  updateTagState,
} from './tags.state.ts';

describe('normalizeTagName helper', () => {
  it('strips leading hashtag, trims whitespace and converts to lowercase', () => {
    expect(normalizeTagName('#Feature')).toBe('feature');
    expect(normalizeTagName('  #Urgent  ')).toBe('urgent');
    expect(normalizeTagName('BUG')).toBe('bug');
    expect(normalizeTagName('   ')).toBe('');
  });
});

describe('tag mutation synchronization with tasks', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    tagsSignal.value = [{ tag_id: 1, name: 'work' }];
    tasksSignal.value = [
      {
        task_id: '1',
        title: 'Task with tag',
        description: null,
        priority_id: 3,
        due_date: null,
        completed: false,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
        tags: [{ tag_id: 1, name: 'work' }],
        subtasks: [],
      },
    ];
  });

  it('syncs updated tag name into tasksSignal', async () => {
    vi.spyOn(tagsApi, 'updateTag').mockResolvedValueOnce({ tag_id: 1, name: 'office' });

    await updateTagState(1, 'office');

    expect(tasksSignal.value[0]?.tags).toEqual([{ tag_id: 1, name: 'office' }]);
  });

  it('removes deleted tag from tasksSignal and clears it from active tag filters', async () => {
    const initialTask = tasksSignal.value[0];
    expect(initialTask).toBeDefined();
    filtersSignal.value = { ...filtersSignal.value, tag_ids: [1] };
    vi.spyOn(tagsApi, 'deleteTag').mockResolvedValueOnce(new Response());
    const listSpy = vi.spyOn(tasksApi, 'list').mockResolvedValueOnce({
      tasks: initialTask ? [{ ...initialTask, tags: [] }] : [],
      meta: {
        page: 1,
        per_page: 5,
        total_pages: 1,
        total_items: 1,
        has_prev: false,
        has_next: false,
      },
    });

    await deleteTagState(1);

    expect(tasksSignal.value[0]?.tags).toEqual([]);
    expect(filtersSignal.value.tag_ids).toBeUndefined();
    expect(listSpy).toHaveBeenCalledTimes(1);
  });

  it('surfaces fetchTags and findOrCreateTag errors via signal and toast', async () => {
    const before = toastsSignal.value.length;
    vi.spyOn(tagsApi, 'getTags').mockRejectedValueOnce(new Error('Tags server down'));
    await fetchTags();
    expect(tagsErrorSignal.value).toBe('Tags server down');

    vi.spyOn(tagsApi, 'createTag').mockRejectedValueOnce(new Error('Create tag failed'));
    const created = await findOrCreateTag('newtag');
    expect(created).toBeNull();

    const added = toastsSignal.value.slice(before);
    expect(added.map((t) => [t.type, t.message])).toEqual([
      ['error', 'Tags server down'],
      ['error', 'Create tag failed'],
    ]);
  });
});
