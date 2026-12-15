import { apiClient } from '@/shared/api/client/index.ts';
import { AuthResponseSchema, MeResponseSchema } from './auth.schemas.ts';
import type { AuthResponse, MeResponse } from './auth.types.ts';

export const authApi = {
  register: (username: string, password: string): Promise<AuthResponse> =>
    apiClient.post('auth/register', { json: { username, password } }).json(AuthResponseSchema),

  login: (username: string, password: string): Promise<AuthResponse> =>
    apiClient.post('auth/login', { json: { username, password } }).json(AuthResponseSchema),

  me: (): Promise<MeResponse> => apiClient.get('auth/me').json(MeResponseSchema),
};
