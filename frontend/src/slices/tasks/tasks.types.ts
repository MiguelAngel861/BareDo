import type { z } from 'zod/mini';
import type {
  PaginationMetaSchema,
  SubtaskCreateSchema,
  SubtaskSchema,
  TaskCreateSchema,
  TaskListResponseSchema,
  TaskResponseSchema,
  TaskUpdateSchema,
} from './tasks.schemas.ts';

export type TaskCreate = z.infer<typeof TaskCreateSchema>;
export type TaskUpdate = z.infer<typeof TaskUpdateSchema>;
export type Task = z.infer<typeof TaskResponseSchema>;
export type Subtask = z.infer<typeof SubtaskSchema>;
export type SubtaskCreate = z.infer<typeof SubtaskCreateSchema>;
export interface SubtaskUpdate {
  title?: string | undefined;
  completed?: boolean | undefined;
}
export interface TaskListParams {
  page: number;
  per_page: number;
  title?: string | undefined;
  completed?: boolean | undefined;
  priority_id?: number | undefined;
  sort?: string | undefined;
  tag_ids?: number[] | undefined;
}
export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;
export type TaskListResponse = z.infer<typeof TaskListResponseSchema>;
export type TaskId = string | number;
export type SubtaskId = string | number;
