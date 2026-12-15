import { apiClient } from '@/shared/api/client/index.ts';
import { TagListResponseSchema, TagSchema } from './tags.schemas.ts';
import type { Tag, TagListResponse } from './tags.types.ts';

export const tagsApi = {
  getTags: (): Promise<TagListResponse> => apiClient.get('tags').json(TagListResponseSchema),

  createTag: (name: string): Promise<Tag> =>
    apiClient.post('tags', { json: { name } }).json(TagSchema),

  updateTag: (tagId: number, name: string): Promise<Tag> =>
    apiClient.put(`tags/${tagId}`, { json: { name } }).json(TagSchema),

  deleteTag: (tagId: number) => apiClient.delete(`tags/${tagId}`),
};
