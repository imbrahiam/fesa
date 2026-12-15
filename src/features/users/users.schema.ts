import { z } from 'zod';
export const adminSearchSchema = z.object({
  q: z.string().trim().max(150).optional(),
  page: z.number().int().positive().max(100000).optional(),
});
export type AdminSearch = z.infer<typeof adminSearchSchema>;
const userId = z.string().min(1).max(255);
export const linkSchema = z.object({
  userId,
  customerId: z.number().int().positive().max(2147483647),
});
export const roleSchema = z.discriminatedUnion('role', [
  linkSchema.extend({ role: z.literal('customer') }),
  z.object({ userId, role: z.enum(['sales', 'admin']) }),
]);
export type RoleInput = z.infer<typeof roleSchema>;
