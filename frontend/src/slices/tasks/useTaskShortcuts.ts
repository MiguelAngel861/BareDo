import { useEffect } from 'preact/hooks';
import { isTypingTarget } from '@/shared/utils/dom.ts';
import { isCommandPaletteOpenSignal } from '@/slices/command-palette/index.ts';
import { isManageTagsModalOpenSignal, openManageTagsModal } from '@/slices/tags/index.ts';
import {
  changePage,
  deletingTaskSignal,
  isFormModalOpenSignal,
  isShortcutHelpModalOpenSignal,
  isTrashModalOpenSignal,
  openCreateModal,
  openEditModal,
  openShortcutHelpModal,
  openTrashModal,
  openViewModal,
  paginationSignal,
  requestDeleteTask,
  selectedTaskIdSignal,
  selectNextTask,
  selectPrevTask,
  tasksSignal,
  toggleTaskWithToast,
  viewingTaskSignal,
} from './tasks.state.ts';

export function isAnyOverlayOpen(): boolean {
  return (
    Boolean(deletingTaskSignal.value) ||
    Boolean(viewingTaskSignal.value) ||
    isFormModalOpenSignal.value ||
    isShortcutHelpModalOpenSignal.value ||
    isCommandPaletteOpenSignal.value ||
    isManageTagsModalOpenSignal.value ||
    isTrashModalOpenSignal.value ||
    Boolean(
      document.querySelector('[role="listbox"], [aria-expanded="true"][aria-haspopup="listbox"]')
    )
  );
}

export function useTaskShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (isTypingTarget(e)) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const role = target?.getAttribute?.('role');
      if (role === 'combobox' || role === 'listbox' || target?.closest?.('[role="listbox"]')) {
        return;
      }

      if (isAnyOverlayOpen()) {
        return;
      }

      const isInteractiveControl =
        tagName === 'button' || tagName === 'a' || role === 'button' || role === 'option';
      if (isInteractiveControl && (e.key === 'Enter' || e.key === ' ')) {
        return;
      }

      const activeTask = tasksSignal.value.find((t) => t.task_id === selectedTaskIdSignal.value);
      const key = e.key.toLowerCase();

      switch (key) {
        case 'j':
        case 'arrowdown': {
          e.preventDefault();
          selectNextTask();
          break;
        }
        case 'k':
        case 'arrowup': {
          e.preventDefault();
          selectPrevTask();
          break;
        }
        case 'h':
        case 'arrowleft': {
          const meta = paginationSignal.value;
          if (meta.has_prev) {
            e.preventDefault();
            changePage(meta.page - 1);
          }
          break;
        }
        case 'l':
        case 'arrowright': {
          const meta = paginationSignal.value;
          if (meta.has_next) {
            e.preventDefault();
            changePage(meta.page + 1);
          }
          break;
        }
        case 'x':
        case ' ': {
          if (activeTask) {
            e.preventDefault();
            void toggleTaskWithToast(activeTask);
          }
          break;
        }
        case 'enter': {
          if (activeTask) {
            e.preventDefault();
            openViewModal(activeTask);
          }
          break;
        }
        case 'e': {
          if (activeTask) {
            e.preventDefault();
            openEditModal(activeTask);
          }
          break;
        }
        case 'd':
        case 'delete': {
          if (activeTask) {
            e.preventDefault();
            requestDeleteTask(activeTask);
          }
          break;
        }
        case 'c': {
          e.preventDefault();
          openCreateModal();
          break;
        }
        case 't': {
          e.preventDefault();
          if (e.shiftKey) {
            openTrashModal();
          } else {
            openManageTagsModal();
          }
          break;
        }
        case '?': {
          e.preventDefault();
          openShortcutHelpModal();
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
