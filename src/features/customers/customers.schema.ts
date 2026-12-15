import { z } from 'zod';

const id = z.number().int().positive().max(2147483647);
export const activeSchema = z.object({ id, active: z.boolean() });
export const customerSchema = z.object({
  id: id.optional(),
  businessName: z.string().trim().min(1).max(150),
  taxId: z
    .string()
    .trim()
    .regex(/^(?:\d{9}|\d{11})$/),
  phone: z.string().trim().max(20),
  city: z.string().trim().max(80),
  address: z.string().trim().max(500),
});
export type CustomerInput = z.infer<typeof customerSchema>;
