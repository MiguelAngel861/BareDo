import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { getErrorMessage } from '@/shared/api/errors/index.ts';
import {
  Button,
  ConfirmModal,
  EmptyState,
  PopoutModal,
  showToast,
  TagChip,
} from '@/shared/ui/index.ts';
import { formatDateTime } from '@/shared/utils/date.ts';
import { isTypingTarget } from '@/shared/utils/dom.ts';
import {
  cancelEmptyTrash,
  cancelPermanentDeleteTask,
  closeTrashModal,
  executeEmptyTrash,
  executePermanentDeleteTask,
  isConfirmEmptyTrashOpenSignal,
  isLoadingTrashSignal,
  isTrashModalOpenSignal,
  loadTrashTasks,
  permanentDeletingTaskSignal,
  requestEmptyTrash,
  requestPermanentDeleteTask,
  restoreTaskAction,
  trashErrorSignal,
  trashPaginationSignal,
  trashTasksSignal,
} from '../../tasks.state.ts';
import type { Task } from '../../tasks.types.ts';
import './TrashModal.css';

export function TrashModal() {
  const isOpen = isTrashModalOpenSignal.value;
  const tasks = trashTasksSignal.value;
  const isLoading = isLoadingTrashSignal.value;
  const trashError = trashErrorSignal.value;
  const pagination = trashPaginationSignal.value;
  const taskToPurge = permanentDeletingTaskSignal.value;
  const isConfirmEmptyOpen = isConfirmEmptyTrashOpenSignal.value;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const isBusyRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      listRef.current
        ?.querySelector('.trash-item-row--selected')
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [isOpen, selectedIndex]);

  useEffect(() => {
    if (selectedIndex >= tasks.length && tasks.length > 0) {
      setSelectedIndex(tasks.length - 1);
    }
  }, [tasks.length, selectedIndex]);

  useLayoutEffect(() => {
    if (!isOpen || taskToPurge !== null || isConfirmEmptyOpen) {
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
        if (tasks.length > 0) {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % tasks.length);
        }
      } else if (key === 'k' || key === 'arrowup') {
        if (tasks.length > 0) {
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + tasks.length) % tasks.length);
        }
      } else if (key === 'r') {
        const selected = tasks[selectedIndex];
        if (selected && !isBusyRef.current) {
          e.preventDefault();
          isBusyRef.current = true;
          restoreTaskAction(selected)
            .then(() => showToast('Task restored', 'success'))
            .catch((err) =>
              showToast(`Error: ${getErrorMessage(err, 'Failed to restore task')}`, 'error')
            )
            .finally(() => {
              isBusyRef.current = false;
            });
        }
      } else if (key === 'd' || key === 'delete') {
        const selected = tasks[selectedIndex];
        if (selected) {
          e.preventDefault();
          requestPermanentDeleteTask(selected);
        }
      } else if (key === 'h' || key === 'arrowleft') {
        if (pagination.has_prev) {
          e.preventDefault();
          loadTrashTasks(pagination.page - 1);
        }
      } else if (key === 'l' || key === 'arrowright') {
        if (pagination.has_next) {
          e.preventDefault();
          loadTrashTasks(pagination.page + 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, taskToPurge, isConfirmEmptyOpen, tasks, selectedIndex, pagination]);

  if (!isOpen) {
    return null;
  }

  const handleRestore = async (task: Task) => {
    if (isBusyRef.current) {
      return;
    }
    isBusyRef.current = true;
    try {
      await restoreTaskAction(task);
      showToast('Task restored', 'success');
    } catch (err) {
      showToast(`Error: ${getErrorMessage(err, 'Failed to restore task')}`, 'error');
    } finally {
      isBusyRef.current = false;
    }
  };

  const handlePermanentDelete = async () => {
    if (isBusyRef.current) {
      return;
    }
    isBusyRef.current = true;
    try {
      await executePermanentDeleteTask();
      showToast('Task permanently deleted', 'success');
    } catch (err) {
      showToast(`Error: ${getErrorMessage(err, 'Failed to delete task permanently')}`, 'error');
    } finally {
      isBusyRef.current = false;
    }
  };

  const handleEmptyTrash = async () => {
    if (isBusyRef.current) {
      return;
    }
    isBusyRef.current = true;
    try {
      await executeEmptyTrash();
      showToast('Trash emptied', 'success');
    } catch (err) {
      showToast(`Error: ${getErrorMessage(err, 'Failed to empty trash')}`, 'error');
    } finally {
      isBusyRef.current = false;
    }
  };

  return (
    <>
      <PopoutModal
        isOpen={isOpen}
        onClose={closeTrashModal}
        title={`Trash Bin // ${pagination.total_items} ${pagination.total_items === 1 ? 'item' : 'items'}`}
      >
        <div class="trash-modal-content">
          <div class="trash-modal-header-actions">
            <p class="trash-modal-desc">
              Discarded tasks remain here until restored or permanently purged.
            </p>
            {tasks.length > 0 && (
              <Button
                type="button"
                id="empty-trash-btn"
                variant="danger"
                size="sm"
                onClick={requestEmptyTrash}
              >
                EMPTY TRASH
              </Button>
            )}
          </div>

          {isLoading ? (
            <div class="trash-empty-state">
              <p class="trash-empty-title">{'// LOADING TRASH...'}</p>
            </div>
          ) : tasks.length === 0 ? (
            trashError ? (
              <EmptyState title="// FAILED TO LOAD TRASH" description={trashError} />
            ) : (
              <EmptyState
                title="// TRASH IS EMPTY"
                description="No discarded tasks. Items moved to trash will appear here."
              />
            )
          ) : (
            <div ref={listRef} class="trash-list" role="list">
              {tasks.map((task, idx) => (
                <div
                  key={task.task_id}
                  class={`trash-item-row ${idx === selectedIndex ? 'trash-item-row--selected' : ''}`.trim()}
                  role="listitem"
                  onMouseMove={() => {
                    if (selectedIndex !== idx) {
                      setSelectedIndex(idx);
                    }
                  }}
                >
                  <div class="trash-item-info">
                    <span class="trash-item-title">{task.title}</span>
                    <div class="trash-item-meta">
                      {task.deleted_at && (
                        <span>DELETED {formatDateTime(task.deleted_at, '')}</span>
                      )}
                      {task.tags && task.tags.length > 0 && (
                        <div class="trash-item-tags">
                          {task.tags.map((tag) => (
                            <TagChip key={tag.tag_id} name={tag.name} variant="subtle" size="sm" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div class="trash-item-actions">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRestore(task)}
                      title={`Restore ${task.title}`}
                    >
                      RESTORE
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => requestPermanentDeleteTask(task)}
                      title={`Permanently delete ${task.title}`}
                    >
                      PURGE
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pagination.total_pages > 1 && (
            <div class="trash-pagination">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!pagination.has_prev}
                onClick={() => loadTrashTasks(pagination.page - 1)}
              >
                PREV
              </Button>
              <span>
                PAGE {pagination.page} OF {pagination.total_pages}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!pagination.has_next}
                onClick={() => loadTrashTasks(pagination.page + 1)}
              >
                NEXT
              </Button>
            </div>
          )}
        </div>
      </PopoutModal>

      {/* Confirmation modal for permanent purge of single task */}
      <ConfirmModal
        isOpen={taskToPurge !== null}
        title="Confirm Permanent Deletion"
        message={
          taskToPurge
            ? `Are you sure you want to permanently purge "${taskToPurge.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="PURGE FOREVER"
        cancelLabel="CANCEL"
        onConfirm={handlePermanentDelete}
        onCancel={cancelPermanentDeleteTask}
      />

      {/* Confirmation modal for empty trash */}
      <ConfirmModal
        isOpen={isConfirmEmptyOpen}
        title="Confirm Empty Trash"
        message={`Are you sure you want to permanently delete all ${pagination.total_items} items in the trash? This cannot be undone.`}
        confirmLabel="EMPTY TRASH NOW"
        cancelLabel="CANCEL"
        onConfirm={handleEmptyTrash}
        onCancel={cancelEmptyTrash}
      />
    </>
  );
}
