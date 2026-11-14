import { createServerFn } from '@tanstack/react-start';
import { findProducts } from '@/server/catalog/catalog.repository';
import { catalogSearchSchema } from './catalog.schema';

export const listProducts = createServerFn({ method: 'GET' })
  .validator(catalogSearchSchema)
  .handler(({ data }) => findProducts(data));
