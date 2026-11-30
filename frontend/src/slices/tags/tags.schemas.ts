import { z } from 'zod/mini';

export const TagSchema = z.object({
  tag_id: z.int(),
  name: z.string(),
});

export const TagListResponseSchema = z.object({
  tags: z.array(TagSchema),
});
