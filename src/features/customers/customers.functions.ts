import { createServerFn } from '@tanstack/react-start';
import { withRole } from '@/middleware/auth';
import {
  customerPage,
  toggleCustomer,
  writeCustomer,
} from '@/server/customers/customers.repository';
import { activeSchema } from '../customers/customers.schema';
import { adminSearchSchema } from '../users/users.schema';
import { customerSchema } from './customers.schema';
export const listCustomers = createServerFn({ method: 'GET' })
  .middleware([withRole('sales', 'admin')])
  .validator(adminSearchSchema)
  .handler(({ data }) => customerPage(data));
export const saveCustomer = createServerFn({ method: 'POST' })
  .middleware([withRole('admin')])
  .validator(customerSchema)
  .handler(({ data, context }) => writeCustomer(context.user, data));
export const setCustomerActive = createServerFn({ method: 'POST' })
  .middleware([withRole('admin')])
  .validator(activeSchema)
  .handler(({ data, context }) => toggleCustomer(context.user, data.id, data.active));
