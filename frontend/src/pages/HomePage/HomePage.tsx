import { useComputed } from '@preact/signals';
import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { useDocumentTitle } from '@/shared/hooks/index.ts';
import { Button, ConfirmModal, showToast } from '@/shared/ui/index.ts';
import { authSignal, logout } from '@/slices/auth/index.ts';
import { CommandPalette, openCommandPalette } from '@/slices/command-palette/index.ts';
import { fetchPriorities } from '@/slices/priorities/index.ts';
import {
  closeManageTagsModal,
  fetchTags,
  isManageTagsModalOpenSignal,
  openManageTagsModal,
} from '@/slices/tags/index.ts';
import {
  cancelDeleteTask,
  closeFormModal,
  closeShortcutHelpModal,
  closeTrashModal,
  closeViewModal,
  deletingTaskSignal,
  executeDeleteTask,
  fetchTrashCount,
  isFormModalOpenSignal,
  isShortcutHelpModalOpenSignal,
  isTrashModalOpenSignal,
  loadTasks,
  openCreateModal,
  openShortcutHelpModal,
  openTrashModal,
  paginationSignal,
  TaskFiltersBar,
  TaskList,
  TaskPagination,
  trashCountSignal,
  useTaskShortcuts,
  viewingTaskSignal,
} from '@/slices/tasks/index.ts';
import './HomePage.css';

function createLazyModal<P extends object = Record<string, never>>(
  load: () => Promise<ComponentType<P>>,
  onFail: () => void
) {
  let Loaded: ComponentType<P> | null = null;
  let pending: Promise<void> | null = null;

  return function LazyModal(props: P) {
    const [, setTick] = useState(0);
    useEffect(() => {
      if (Loaded) {
        return;
      }
      let active = true;
      if (!pending) {
        pending = load()
          .then((component) => {
            Loaded = component;
          })
          .catch(() => {
            onFail();
            showToast('Failed to load dialog. Please try again.', 'error');
          })
          .finally(() => {
            pending = null;
          });
      }
      pending.then(() => {
        if (active && Loaded) {
          setTick((t) => t + 1);
        }
      });
      return () => {
        active = false;
      };
    }, []);
    return Loaded ? <Loaded {...props} /> : null;
  };
}

const TaskPopoutModal = createLazyModal(
  () => import('@/slices/tasks/ui/TaskPopoutModal/index.ts').then((m) => m.TaskPopoutModal),
  closeFormModal
);
const TaskDetailModal = createLazyModal(
  () => import('@/slices/tasks/ui/TaskDetailModal/index.ts').then((m) => m.TaskDetailModal),
  closeViewModal
);
const ManageTagsModal = createLazyModal(
  () => import('@/slices/tags/ui/ManageTagsModal/index.ts').then((m) => m.ManageTagsModal),
  closeManageTagsModal
);
const TrashModal = createLazyModal(
  () => import('@/slices/tasks/ui/TrashModal/index.ts').then((m) => m.TrashModal),
  closeTrashModal
);
const ShortcutHelpModal = createLazyModal(
  () => import('@/slices/tasks/ui/ShortcutHelpModal/index.ts').then((m) => m.ShortcutHelpModal),
  closeShortcutHelpModal
);

export function HomePage() {
  useDocumentTitle('Tasks — BareDo');
  const location = useLocation();
  const user = authSignal.value.user;
  const isAuthenticated = authSignal.value.isAuthenticated;
  const totalItems = paginationSignal.value.total_items;
  const deletingTask = deletingTaskSignal.value;
  const isFormModalOpen = isFormModalOpenSignal.value;
  const isViewingTask = useComputed(() => Boolean(viewingTaskSignal.value)).value;
  const isManageTagsOpen = isManageTagsModalOpenSignal.value;
  const isTrashModalOpen = isTrashModalOpenSignal.value;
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
    if (!isAuthenticated) {
      return;
    }
    loadTasks();
    fetchPriorities();
    fetchTags();
    fetchTrashCount();
  }, [isAuthenticated]);

  useTaskShortcuts();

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

      {isFormModalOpen && <TaskPopoutModal />}
      {isViewingTask && <TaskDetailModal />}
      {isManageTagsOpen && <ManageTagsModal />}
      {isTrashModalOpen && <TrashModal />}
      {isShortcutModalOpen && (
        <ShortcutHelpModal isOpen={isShortcutModalOpen} onClose={closeShortcutHelpModal} />
      )}

      {Boolean(deletingTask) && (
        <ConfirmModal
          isOpen={true}
          title="Move to Trash"
          message={`Are you sure you want to move "${deletingTask?.title}" to trash? You can restore it later.`}
          confirmLabel="Move to Trash"
          cancelLabel="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={cancelDeleteTask}
        />
      )}

      <CommandPalette />
    </div>
  );
}
