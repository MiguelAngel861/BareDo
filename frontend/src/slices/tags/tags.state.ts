import { signal } from '@preact/signals';
import { getErrorMessage } from '@/shared/api/errors/index.ts';
import { showToast } from '@/shared/ui/Toast/toast.state.ts';
import { tagsApi } from './tags.api.ts';
import type { Tag } from './tags.types.ts';

type TagMutationEvent = { type: 'updated'; tag: Tag } | { type: 'deleted'; tagId: number };
type TagMutationListener = (event: TagMutationEvent) => void;

const tagMutationListeners = new Set<TagMutationListener>();

export function onTagMutation(listener: TagMutationListener): () => void {
  tagMutationListeners.add(listener);
  return () => tagMutationListeners.delete(listener);
}

export const tagsSignal = signal<Tag[]>([]);
export const tagsErrorSignal = signal<string | null>(null);
export const isManageTagsModalOpenSignal = signal<boolean>(false);

export function openManageTagsModal(): void {
  isManageTagsModalOpenSignal.value = true;
}

export function closeManageTagsModal(): void {
  isManageTagsModalOpenSignal.value = false;
}

export function resetTagsState(): void {
  tagsSignal.value = [];
  tagsErrorSignal.value = null;
  isManageTagsModalOpenSignal.value = false;
}

export async function fetchTags(): Promise<void> {
  tagsErrorSignal.value = null;
  try {
    const res = await tagsApi.getTags();
    tagsSignal.value = res.tags;
  } catch (err) {
    const message = getErrorMessage(err, 'Failed to load tags');
    tagsErrorSignal.value = message;
    showToast(message, 'error');
  }
}

export function normalizeTagName(name: string): string {
  return name.trim().toLowerCase().replace(/^#/, '');
}

export async function findOrCreateTag(name: string): Promise<Tag | null> {
  const clean = normalizeTagName(name);
  if (!clean) {
    return null;
  }

  const existing = tagsSignal.value.find((t) => t.name.toLowerCase() === clean);
  if (existing) {
    return existing;
  }

  try {
    const created = await tagsApi.createTag(clean);
    tagsSignal.value = [...tagsSignal.value, created];
    tagsErrorSignal.value = null;
    return created;
  } catch (err) {
    showToast(getErrorMessage(err, 'Failed to create tag'), 'error');
    return null;
  }
}

export async function updateTagState(tagId: number, name: string): Promise<Tag | null> {
  const clean = normalizeTagName(name);
  if (!clean) {
    return null;
  }

  const updated = await tagsApi.updateTag(tagId, clean);
  tagsSignal.value = tagsSignal.value.map((t) => (t.tag_id === tagId ? updated : t));
  for (const listener of tagMutationListeners) {
    listener({ type: 'updated', tag: updated });
  }

  return updated;
}

export async function deleteTagState(tagId: number): Promise<boolean> {
  await tagsApi.deleteTag(tagId);
  tagsSignal.value = tagsSignal.value.filter((t) => t.tag_id !== tagId);
  for (const listener of tagMutationListeners) {
    listener({ type: 'deleted', tagId });
  }

  return true;
}
