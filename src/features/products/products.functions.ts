import { createServerFn } from '@tanstack/react-start';
import { withRole } from '@/middleware/auth';
import { productPage, toggleProduct, writeProduct } from '@/server/products/products.repository';
import { activeSchema } from '../customers/customers.schema';
import { adminSearchSchema } from '../users/users.schema';
import { productSchema } from './products.schema';
export const listAdminProducts = createServerFn({ method: 'GET' })
  .middleware([withRole('sales', 'admin')])
  .validator(adminSearchSchema)
  .handler(({ data }) => productPage(data));
export const saveProduct = createServerFn({ method: 'POST' })
  .middleware([withRole('admin')])
  .validator(productSchema)
  .handler(({ data, context }) => writeProduct(context.user, data));
export const setProductActive = createServerFn({ method: 'POST' })
  .middleware([withRole('admin')])
  .validator(activeSchema)
  .handler(({ data, context }) => toggleProduct(context.user, data.id, data.active));
