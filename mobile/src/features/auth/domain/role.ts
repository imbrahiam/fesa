import type { UserRole } from '@contracts/auth/auth.schema';
import { m } from '@/paraglide/messages';

export const roleLabel: Record<UserRole, () => string> = {
  customer: m.role_customer,
  sales: m.role_sales,
  admin: m.role_admin,
};
