import { z } from 'zod';
export const notificationData = z.object({
  requestId: z.number().int().positive().max(2147483647),
});
export function shouldExplain(sent: boolean, asked: boolean, available: boolean) {
  return sent && !asked && available;
}
