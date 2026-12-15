import { z } from 'zod';
export const pushTokenSchema = z.object({
  token: z
    .string()
    .max(300)
    .regex(/^ExponentPushToken\[[\w-]+\]$/),
  platform: z.enum(['android', 'ios']),
});
