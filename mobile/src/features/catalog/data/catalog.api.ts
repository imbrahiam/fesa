import {
  type CatalogSearch,
  type ProductSummary,
  productPageSchema,
  productSummarySchema,
} from '@contracts/catalog/catalog.schema';
import { reachableUrl } from '@/core/config';
import { apiGet } from '@/core/http';

function withReachableImage(product: ProductSummary): ProductSummary {
  return { ...product, imageUrl: product.imageUrl ? reachableUrl(product.imageUrl) : null };
}

export async function fetchProducts(search: CatalogSearch) {
  const page = await apiGet('/api/v1/products', productPageSchema, search);
  return { ...page, items: page.items.map(withReachableImage) };
}

/** `GET /api/v1/products/:id` is card EN-04; until it exists the detail screen uses the list cache. */
export async function fetchProduct(productId: number) {
  return withReachableImage(await apiGet(`/api/v1/products/${productId}`, productSummarySchema));
}
