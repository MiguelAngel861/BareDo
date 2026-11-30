import { useLayoutEffect } from 'preact/hooks';
import { Badge, Button, PopoutModal, TagChip } from '@/shared/ui/index.ts';
import { formatDate, formatDateTime } from '@/shared/utils/date.ts';
import { isTypingTarget } from '@/shared/utils/dom.ts';
import {
  getPriorityBadgeVariant,
  getPriorityDescription,
  getPriorityLabel,
} from '@/slices/priorities/index.ts';
import {
  closeViewModal,
  openEditModal,
  requestDeleteTask,
  toggleTaskWithToast,
  viewingTaskSignal,
} from '../../tasks.state.ts';
import { SubtaskList } from '../SubtaskList/index.ts';
import './TaskDetailModal.css';

export function TaskDetailModal() {
  const task = viewingTaskSignal.value;

  useLayoutEffect(() => {
    if (!task) {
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

      if (key === 'e') {
        e.preventDefault();
        openEditModal(task);
      } else if (key === 'x') {
        e.preventDefault();
        void toggleTaskWithToast(task);
      } else if (key === 'd' || key === 'delete') {
        e.preventDefault();
        closeViewModal();
        requestDeleteTask(task);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task]);

  if (!task) {
    return null;
  }

  const priorityLabel = getPriorityLabel(task.priority_id);
  const priorityDesc = getPriorityDescription(task.priority_id);

  const handleEdit = () => {
    openEditModal(task);
  };

  const handleDelete = () => {
    closeViewModal();
    requestDeleteTask(task);
  };

  const handleToggle = () => {
    void toggleTaskWithToast(task);
  };

  return (
    <PopoutModal isOpen={Boolean(task)} onClose={closeViewModal} title="Task Preview">
      <div class="task-detail-container">
        <header class="task-detail-header">
          <div class="task-detail-badge-group">
            <Badge variant={task.completed ? 'success' : 'outline'} size="sm">
              {task.completed ? '● COMPLETED' : '○ PENDING'}
            </Badge>

            <Badge
              variant={getPriorityBadgeVariant(task.priority_id)}
              size="sm"
              title={priorityDesc || undefined}
            >
              {priorityLabel}
            </Badge>

            {task.due_date && (
              <Badge variant="default" size="sm">
                DUE: {formatDate(task.due_date)}
              </Badge>
            )}
          </div>

          <h3 class={`task-detail-title ${task.completed ? 'completed' : ''}`.trim()}>
            {task.title}
          </h3>

          {priorityDesc && (
            <p class="task-detail-priority-desc">
              <strong>Priority Guide:</strong> {priorityDesc}
            </p>
          )}
        </header>

        <div class="task-detail-section">
          <h4 class="task-detail-section-title">Description</h4>
          {task.description ? (
            <div class="task-detail-description">{task.description}</div>
          ) : (
            <p class="task-detail-empty-text">No description provided for this task.</p>
          )}
        </div>

        {task.tags && task.tags.length > 0 && (
          <div class="task-detail-section task-detail-section--tags">
            <h4 class="task-detail-section-title">Tags</h4>
            <div class="task-tags">
              {task.tags.map((tag) => (
                <TagChip key={tag.tag_id} name={tag.name} variant="subtle" size="sm" />
              ))}
            </div>
          </div>
        )}

        <div class="task-detail-section task-detail-section--subtasks">
          <SubtaskList taskId={task.task_id} subtasks={task.subtasks || []} />
        </div>

        <footer class="task-detail-meta-grid">
          <div class="task-detail-meta-item">
            <span class="meta-label">Created</span>
            <span class="meta-value">{formatDateTime(task.created_at)}</span>
          </div>
          <div class="task-detail-meta-item">
            <span class="meta-label">Updated</span>
            <span class="meta-value">{formatDateTime(task.updated_at)}</span>
          </div>
        </footer>

        <div class="task-detail-actions">
          <Button type="button" variant="secondary" size="md" onClick={handleEdit}>
            Edit Task
          </Button>

          <Button type="button" variant="primary" size="md" onClick={handleToggle}>
            {task.completed ? 'Mark Pending' : 'Mark Completed'}
          </Button>

          <Button type="button" variant="danger" size="md" onClick={handleDelete}>
            Delete Task
          </Button>
        </div>
      </div>
    </PopoutModal>
  );
}
