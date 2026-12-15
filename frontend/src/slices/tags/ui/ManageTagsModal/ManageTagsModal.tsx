import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { getErrorMessage } from '@/shared/api/errors/index.ts';
import {
  Button,
  ConfirmModal,
  EmptyState,
  InputField,
  PopoutModal,
  showToast,
  TagChip,
} from '@/shared/ui/index.ts';
import { isTypingTarget } from '@/shared/utils/dom.ts';
import {
  closeManageTagsModal,
  deleteTagState,
  findOrCreateTag,
  isManageTagsModalOpenSignal,
  normalizeTagName,
  tagsErrorSignal,
  tagsSignal,
  updateTagState,
} from '../../tags.state.ts';
import type { Tag } from '../../tags.types.ts';
import './ManageTagsModal.css';

export function ManageTagsModal() {
  const isOpen = isManageTagsModalOpenSignal.value;
  const tags = tagsSignal.value;
  const tagsError = tagsErrorSignal.value;

  const [newTagName, setNewTagName] = useState('');
  const [editingTagId, setEditingTagId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const newTagInputRef = useRef<HTMLInputElement>(null);
  const editTagInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      listRef.current
        ?.querySelector('.manage-tag-row--selected')
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    if (selectedIndex >= tags.length && tags.length > 0) {
      setSelectedIndex(tags.length - 1);
    }
  }, [tags.length, selectedIndex]);

  useLayoutEffect(() => {
    if (editingTagId !== null) {
      editTagInputRef.current?.focus();
    }
  }, [editingTagId]);

  useLayoutEffect(() => {
    if (!isOpen || tagToDelete !== null || editingTagId !== null) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (isTypingTarget(e)) {
        return;
      }

      const key = e.key.toLowerCase();

      if (key === 'j' || key === 'arrowdown') {
        if (tags.length > 0) {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % tags.length);
        }
      } else if (key === 'k' || key === 'arrowup') {
        if (tags.length > 0) {
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + tags.length) % tags.length);
        }
      } else if (key === 'e') {
        const selected = tags[selectedIndex];
        if (selected) {
          e.preventDefault();
          setEditingTagId(selected.tag_id);
          setEditingName(selected.name);
          setError(null);
        }
      } else if (key === 'd' || key === 'delete') {
        const selected = tags[selectedIndex];
        if (selected) {
          e.preventDefault();
          setTagToDelete(selected);
        }
      } else if (key === 'c' || key === '/') {
        e.preventDefault();
        newTagInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, tagToDelete, editingTagId, tags, selectedIndex]);

  if (!isOpen) {
    return null;
  }

  const handleCreate = async (e: Event) => {
    e.preventDefault();
    if (isBusy) {
      return;
    }
    const clean = normalizeTagName(newTagName);
    if (!clean) {
      return;
    }
    if (clean.length > 30) {
      setError('Tag name cannot exceed 30 characters');
      return;
    }

    setError(null);
    setIsBusy(true);
    try {
      const created = await findOrCreateTag(clean);
      if (created) {
        setNewTagName('');
      }
    } finally {
      setIsBusy(false);
    }
  };

  const startEdit = (tag: Tag) => {
    setEditingTagId(tag.tag_id);
    setEditingName(tag.name);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingTagId(null);
    setEditingName('');
    setError(null);
  };

  const handleSaveEdit = async (tagId: number) => {
    if (isBusy) {
      return;
    }
    const clean = normalizeTagName(editingName);
    if (!clean) {
      setError('Tag name cannot be empty');
      return;
    }
    if (clean.length > 30) {
      setError('Tag name cannot exceed 30 characters');
      return;
    }

    setError(null);
    setIsBusy(true);
    try {
      const res = await updateTagState(tagId, clean);
      if (res) {
        showToast(`Tag #${clean} updated`, 'success');
        setEditingTagId(null);
        setEditingName('');
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update tag'), 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!tagToDelete || isBusy) {
      return;
    }
    const name = tagToDelete.name;
    setIsBusy(true);
    try {
      await deleteTagState(tagToDelete.tag_id);
      showToast(`Tag #${name} deleted`, 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete tag'), 'error');
    } finally {
      setIsBusy(false);
      setTagToDelete(null);
    }
  };

  return (
    <>
      <PopoutModal isOpen={isOpen} onClose={closeManageTagsModal} title="Manage Tags">
        <div class="manage-tags-content">
          <p class="manage-tags-desc">
            Rename or delete tags. Changes immediately sync across all associated tasks.
          </p>

          <form class="manage-tags-create-bar" onSubmit={handleCreate}>
            <InputField
              id="manage-tags-new-tag"
              inputRef={newTagInputRef}
              type="text"
              placeholder="Create new tag..."
              maxLength={30}
              value={newTagName}
              onInput={(val) => setNewTagName(val)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  (e.currentTarget as HTMLElement)
                    .closest<HTMLElement>('.modal-container')
                    ?.focus();
                }
              }}
              aria-label="New tag name"
              className="manage-tags-create-field"
              noMargin={true}
            />
            <Button type="submit" variant="primary" size="md">
              + ADD TAG
            </Button>
          </form>

          {error && <span class="error-message">{error}</span>}

          {tags.length === 0 ? (
            tagsError ? (
              <EmptyState
                id="manage-tags-error"
                title="// FAILED TO LOAD TAGS"
                description={tagsError}
              />
            ) : (
              <EmptyState
                id="manage-tags-empty"
                title="// NO TAGS FOUND"
                description="No tags created yet. Use the field above to add your first tag."
              />
            )
          ) : (
            <div ref={listRef} class="manage-tags-list" role="list">
              {tags.map((tag, idx) => {
                const isEditing = editingTagId === tag.tag_id;

                if (isEditing) {
                  return (
                    <div key={tag.tag_id} class="manage-tag-row manage-tag-row--selected">
                      <div class="manage-tag-edit-form">
                        <InputField
                          id={`manage-tag-edit-${tag.tag_id}`}
                          inputRef={editTagInputRef}
                          type="text"
                          maxLength={30}
                          value={editingName}
                          onInput={(val) => setEditingName(val)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveEdit(tag.tag_id);
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              e.stopPropagation();
                              const modal = (e.currentTarget as HTMLElement).closest<HTMLElement>(
                                '.modal-container'
                              );
                              cancelEdit();
                              modal?.focus();
                            }
                          }}
                          aria-label={`Edit tag ${tag.name}`}
                          className="manage-tag-edit-field"
                          inputClassName="manage-tag-edit-input"
                          noMargin={true}
                        />
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleSaveEdit(tag.tag_id)}
                        >
                          Save
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={cancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={tag.tag_id}
                    class={`manage-tag-row ${idx === selectedIndex ? 'manage-tag-row--selected' : ''}`.trim()}
                    role="listitem"
                    onMouseMove={() => {
                      if (selectedIndex !== idx) {
                        setSelectedIndex(idx);
                      }
                    }}
                  >
                    <div class="manage-tag-info">
                      <TagChip name={tag.name} variant="default" size="sm" />
                    </div>

                    <div class="manage-tag-actions">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => startEdit(tag)}
                        aria-label={`Edit tag ${tag.name}`}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setTagToDelete(tag)}
                        aria-label={`Delete tag ${tag.name}`}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </PopoutModal>

      <ConfirmModal
        isOpen={Boolean(tagToDelete)}
        title="Delete Tag"
        message={`Are you sure you want to delete tag "#${tagToDelete?.name}"? It will be removed from all associated tasks. This action cannot be undone.`}
        confirmLabel="Delete Tag"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTagToDelete(null)}
      />
    </>
  );
}
