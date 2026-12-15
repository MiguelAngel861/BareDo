import { z } from 'zod/mini';

export const PrioritySchema = z.object({
  priority_id: z.int().check(z.positive()),
  name: z.string(),
  level: z.int().check(z.positive()),
  description: z.nullable(z.string()),
});

export const PriorityListResponseSchema = z.object({
  priorities: z.array(PrioritySchema),
});
