import { signal } from '@preact/signals';
import { getErrorMessage } from '@/shared/api/errors/index.ts';
import { showToast } from '@/shared/ui/Toast/toast.state.ts';
import { prioritiesApi } from './priorities.api.ts';
import type { Priority } from './priorities.types.ts';

export const prioritiesSignal = signal<Priority[]>([
  { priority_id: 1, name: 'Low', level: 1, description: 'Tareas sin urgencia' },
  { priority_id: 2, name: 'Medium-Low', level: 2, description: 'Tareas de baja prioridad' },
  { priority_id: 3, name: 'Medium', level: 3, description: 'Tareas regulares' },
  { priority_id: 4, name: 'Medium-High', level: 4, description: 'Tareas de alta atención' },
  { priority_id: 5, name: 'High', level: 5, description: 'Tareas críticas y urgentes' },
]);

export const prioritiesErrorSignal = signal<string | null>(null);

export async function fetchPriorities(): Promise<void> {
  prioritiesErrorSignal.value = null;
  try {
    const res = await prioritiesApi.list();
    if (res.priorities && res.priorities.length > 0) {
      prioritiesSignal.value = res.priorities;
    }
  } catch (err) {
    const message = getErrorMessage(err, 'Failed to load priorities');
    prioritiesErrorSignal.value = message;
    showToast(message, 'error');
  }
}

export function getPriorityLabel(id: number): string {
  const p = prioritiesSignal.value.find((item) => item.priority_id === id);
  return p ? p.name : `Priority ${id}`;
}

export function getPriorityDescription(id: number): string {
  return prioritiesSignal.value.find((item) => item.priority_id === id)?.description ?? '';
}

export type PriorityBadgeVariant = 'danger' | 'solid' | 'outline' | 'default';

export function getPriorityBadgeVariant(id: number): PriorityBadgeVariant {
  if (id === 5) {
    return 'danger';
  }
  if (id === 4) {
    return 'solid';
  }
  if (id === 3) {
    return 'outline';
  }
  return 'default';
}
