import { z } from 'zod/mini';
import { TagSchema } from '@/slices/tags/tags.schemas.ts';

const TaskTitleSchema = z
  .string()
  .check(
    z.minLength(1, 'Title is required'),
    z.minLength(5, 'Title must be at least 5 characters'),
    z.maxLength(40, 'Title must be 40 characters or less')
  );

const TaskDescriptionSchema = z
  .string()
  .check(z.maxLength(500, 'Description must be 500 characters or less'));

export const SubtaskSchema = z.object({
  subtask_id: z.union([z.string(), z.number()]),
  task_id: z.union([z.string(), z.number()]),
  title: z.string(),
  completed: z.boolean(),
  created_at: z.string(),
});

export const SubtaskCreateSchema = z.object({
  title: z.string().check(z.minLength(1), z.maxLength(120)),
  completed: z._default(z.boolean(), false),
});

export const SubtaskUpdateSchema = z.object({
  title: z.optional(z.string().check(z.minLength(1), z.maxLength(120))),
  completed: z.optional(z.boolean()),
});

export const SubtaskListResponseSchema = z.object({
  subtasks: z.array(SubtaskSchema),
});

export const TaskCreateSchema = z.object({
  title: TaskTitleSchema,
  description: z._default(TaskDescriptionSchema, ''),
  priority_id: z._default(z.int().check(z.positive()), 3),
  due_date: z.optional(z.nullable(z.string())),
  completed: z._default(z.boolean(), false),
  tag_ids: z.optional(z.array(z.int()).check(z.maxLength(7))),
  subtasks: z.optional(z.array(SubtaskCreateSchema)),
});

export const TaskUpdateSchema = z.object({
  title: z.optional(TaskTitleSchema),
  description: z.optional(TaskDescriptionSchema),
  priority_id: z.optional(z.int().check(z.positive())),
  due_date: z.optional(z.nullable(z.string())),
  completed: z.optional(z.boolean()),
  tag_ids: z.optional(z.array(z.int()).check(z.maxLength(7))),
});

export const TaskResponseSchema = z.object({
  task_id: z.union([z.string(), z.number()]),
  title: z.string(),
  description: z.nullable(z.string()),
  priority_id: z.int().check(z.positive()),
  due_date: z.nullable(z.string()),
  completed: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  deleted_at: z.optional(z.nullable(z.string())),
  tags: z._default(z.array(TagSchema), []),
  subtasks: z._default(z.array(SubtaskSchema), []),
});

export const TrashCountResponseSchema = z.object({
  count: z.int().check(z.nonnegative()),
});

export const TaskListParamsSchema = z.object({
  page: z._default(z.int().check(z.positive()), 1),
  per_page: z._default(z.int().check(z.positive(), z.maximum(100)), 5),
  title: z.optional(z.string()),
  completed: z.optional(z.boolean()),
  priority_id: z.optional(z.int().check(z.positive())),
  sort: z.optional(z.string()),
  tag_ids: z.optional(z.array(z.int())),
});

export const PaginationMetaSchema = z.object({
  page: z.int().check(z.positive()),
  per_page: z.int().check(z.positive()),
  total_pages: z.int().check(z.nonnegative()),
  total_items: z.int().check(z.nonnegative()),
  has_prev: z.boolean(),
  has_next: z.boolean(),
});

export const TaskListResponseSchema = z.object({
  tasks: z.array(TaskResponseSchema),
  meta: PaginationMetaSchema,
});
