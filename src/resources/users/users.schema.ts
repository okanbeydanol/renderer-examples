import { z } from '@/openapi/zod';
import { defineEntity } from '@/core/resource';

// One schema = TS type + request validation + dummy-data target + OpenAPI.
export const user = defineEntity({
  name: z.string().min(1).openapi({ example: 'Ada Lovelace' }),
  email: z.email().openapi({ example: 'ada@example.com' }),
  role: z.enum(['admin', 'member']).openapi({ example: 'member' }),
  isActive: z.boolean().openapi({ example: true }),
  avatarUrl: z.url().openapi({ example: 'https://i.pravatar.cc/150?img=5' }),
});

export type User = z.infer<typeof user.schema>;
