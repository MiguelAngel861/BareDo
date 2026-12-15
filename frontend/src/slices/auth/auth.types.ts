import type { z } from 'zod/mini';
import type { AuthResponseSchema, MeResponseSchema, UserSchema } from './auth.schemas.ts';

export type AuthResponse = z.infer<typeof AuthResponseSchema>;
export type User = z.infer<typeof UserSchema>;
export type MeResponse = z.infer<typeof MeResponseSchema>;
