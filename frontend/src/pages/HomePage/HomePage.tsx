import { useEffect } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { useDocumentTitle } from '@/shared/hooks/index.ts';
import {
  Button,
  ConfirmModal,
  isCommandPaletteOpenSignal,
  openCommandPalette,
  showToast,
} from '@/shared/ui/index.ts';
import { authSignal, logout } from '@/slices/auth/index.ts';
import { fetchPriorities } from '@/slices/priorities/index.ts';
import {
  fetchTags,
  isManageTagsModalOpenSignal,
  ManageTagsModal,
  openManageTagsModal,
} from '@/slices/tags/index.ts';
import {
  cancelDeleteTask,
  changePage,
  closeShortcutHelpModal,
  deletingTaskSignal,
  executeDeleteTask,
  fetchTrashCount,
  isFormModalOpenSignal,
  isShortcutHelpModalOpenSignal,
  isTrashModalOpenSignal,
  loadTasks,
  openCreateModal,
  openEditModal,
  openShortcutHelpModal,
  openTrashModal,
  openViewModal,
  paginationSignal,
  requestDeleteTask,
  ShortcutHelpModal,
  selectedTaskIdSignal,
  selectNextTask,
  selectPrevTask,
  TaskDetailModal,
  TaskFiltersBar,
  TaskList,
  TaskPagination,
  TaskPopoutModal,
  TrashModal,
  tasksSignal,
  toggleTaskComplete,
  trashCountSignal,
  viewingTaskSignal,
} from '@/slices/tasks/index.ts';
import './HomePage.css';

export function HomePage() {
  useDocumentTitle('Tasks — BareDo');
  const location = useLocation();
  const user = authSignal.value.user;
  const totalItems = paginationSignal.value.total_items;
  const deletingTask = deletingTaskSignal.value;
  const isShortcutModalOpen = isShortcutHelpModalOpenSignal.value;
  const trashCount = trashCountSignal.value;

  const handleLogout = () => {
    logout();
    location.route('/login');
  };

  const handleConfirmDelete = async () => {
    try {
      await executeDeleteTask();
      showToast('Task moved to trash', 'success');
    } catch {
      showToast('Failed to delete task', 'error');
    }
  };

  useEffect(() => {
    if (authSignal.value.user) {
      loadTasks();
      fetchPriorities();
      fetchTags();
      fetchTrashCount();
    }

    const handleServerReady = () => {
      loadTasks();
      fetchPriorities();
      fetchTags();
      fetchTrashCount();
    };
    window.addEventListener('server-ready', handleServerReady, { once: true });
    return () => window.removeEventListener('server-ready', handleServerReady);
  }, []);

  // Global Keyboard shortcuts listener (Vim-style J/K/H/L, X, Enter, E, D, C, T, Shift+T, ?)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      // 1. Ignore if typing in text fields
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const isEditable =
        target?.isContentEditable ||
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select';

      if (isEditable) {
        return;
      }

      // 2. Ignore single-key shortcuts if an overlay/modal is open
      const isAnyModalOpen =
        Boolean(deletingTaskSignal.value) ||
        Boolean(viewingTaskSignal.value) ||
        isFormModalOpenSignal.value ||
        isShortcutHelpModalOpenSignal.value ||
        isCommandPaletteOpenSignal.value ||
        isManageTagsModalOpenSignal.value ||
        isTrashModalOpenSignal.value;

      if (isAnyModalOpen) {
        return;
      }

      // Let Enter/Space activate focused interactive controls natively
      const role = target?.getAttribute?.('role');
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
            toggleTaskComplete(activeTask)
              .then((isCompleted) => {
                showToast(
                  isCompleted ? 'Task marked as completed' : 'Task marked as pending',
                  'success'
                );
              })
              .catch(() => {
                showToast('Failed to update status', 'error');
              });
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
          // Use shiftKey explicitly so Caps Lock never swaps Trash and Manage Tags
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

  return (
    <div class="home-layout">
      <a href="#main" class="skip-link">
        Skip to content
      </a>

      <header class="site-header">
        <div class="header-inner">
          <h1 class="site-title">BareDo</h1>

          <div class="header-actions">
            <span id="auth-status" aria-live="polite" style={{ color: 'var(--success)' }}>
              {user?.username ? user.username : 'Authenticated'}
            </span>
            <Button
              type="button"
              id="open-command-palette-btn"
              variant="ghost"
              size="sm"
              title="Command Palette"
              onClick={() => openCommandPalette()}
              className="header-cmd-btn"
            >
              COMMANDS
            </Button>
            <Button
              type="button"
              id="open-shortcuts-help-btn"
              variant="ghost"
              size="sm"
              title="Keyboard Shortcuts (?)"
              onClick={() => openShortcutHelpModal()}
              aria-label="Keyboard Shortcuts"
            >
              ?
            </Button>

            <div id="auth-section" class="auth-minimal">
              <Button
                id="logout-btn"
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main id="main">
        <section id="task-list-section" class="section section--list">
          <header class="section-header section-header--minimal">
            <div class="section-header-left">
              <h2>Tasks</h2>
              <span id="task-count" class="task-count" aria-live="polite">
                {totalItems} {totalItems === 1 ? 'task' : 'tasks'}
              </span>
            </div>
            <div class="section-header-actions">
              <Button
                type="button"
                id="open-trash-btn"
                variant="ghost"
                size="md"
                onClick={() => openTrashModal()}
                title="View discarded tasks (Shift+T)"
              >
                TRASH ({trashCount})
              </Button>
              <Button
                type="button"
                id="manage-tags-btn"
                variant="ghost"
                size="md"
                onClick={() => openManageTagsModal()}
                title="Manage tags (T)"
              >
                MANAGE TAGS
              </Button>
              <Button
                type="button"
                id="open-create-task-btn"
                variant="primary"
                size="md"
                onClick={() => openCreateModal()}
              >
                + CREATE TASK
              </Button>
            </div>
          </header>

          <TaskFiltersBar />
          <TaskList />
          <TaskPagination />
        </section>
      </main>

      <TaskPopoutModal />
      <TaskDetailModal />
      <ManageTagsModal />
      <TrashModal />

      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        title="Move to Trash"
        message={`Are you sure you want to move "${deletingTask?.title}" to trash? You can restore it later.`}
        confirmLabel="Move to Trash"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={cancelDeleteTask}
      />

      <ShortcutHelpModal isOpen={isShortcutModalOpen} onClose={closeShortcutHelpModal} />
    </div>
  );
}
