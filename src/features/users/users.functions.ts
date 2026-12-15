import { createServerFn } from '@tanstack/react-start';
import { withRole } from '@/middleware/auth';
import { assignRole, userPage } from '@/server/users/users.repository';
import { adminSearchSchema, linkSchema, roleSchema } from './users.schema';
export const listUsers = createServerFn({ method: 'GET' })
  .middleware([withRole('admin')])
  .validator(adminSearchSchema)
  .handler(({ data }) => userPage(data));
export const setUserRole = createServerFn({ method: 'POST' })
  .middleware([withRole('admin')])
  .validator(roleSchema)
  .handler(({ data, context }) => assignRole(context.user, data));
export const linkUserToCustomer = createServerFn({ method: 'POST' })
  .middleware([withRole('admin')])
  .validator(linkSchema)
  .handler(({ data, context }) => assignRole(context.user, { ...data, role: 'customer' }, true));
