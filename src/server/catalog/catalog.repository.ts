import { and, asc, count, eq, ilike, or } from 'drizzle-orm';
import {
  type CatalogSearch,
  type CategorySlug,
  categorySlugs,
  PAGE_SIZE,
  type ProductPage,
  type ProductSummary,
} from '@/features/catalog/catalog.schema';
import { db } from '../db/client';
import { categories, products } from '../db/schema';
import { mediaUrl } from '../storage/media';

const productSelection = {
  id: products.id,
  sku: products.sku,
  name: products.name,
  description: products.description,
  category: categories.slug,
  referencePrice: products.referencePrice,
  availability: products.availability,
  imageKey: products.imageKey,
};

type ProductRow = Pick<
  typeof products.$inferSelect,
  'id' | 'sku' | 'name' | 'description' | 'referencePrice' | 'availability' | 'imageKey'
> & {
  category: string;
};

function isCategorySlug(slug: string): slug is CategorySlug {
  return categorySlugs.some((candidate) => candidate === slug);
}

function toProductSummary({ imageKey, ...row }: ProductRow): ProductSummary | undefined {
  if (!isCategorySlug(row.category)) {
    return undefined;
  }

  return {
    ...row,
    category: row.category,
    imageUrl: imageKey ? mediaUrl(imageKey) : null,
  };
}

/** `%` and `_` typed by a user are text to find, not wildcards. */
function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, (character) => `\\${character}`);
}

export async function findProducts(search: CatalogSearch): Promise<ProductPage> {
  const term = search.q ? `%${escapeLike(search.q)}%` : undefined;

  const where = and(
    eq(products.active, true),
    search.category ? eq(categories.slug, search.category) : undefined,
    term ? or(ilike(products.name, term), ilike(products.sku, term)) : undefined,
  );

  const [totals] = await db
    .select({ total: count() })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where);

  const total = totals?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(search.page ?? 1, pageCount);

  const rows = await db
    .select(productSelection)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .orderBy(asc(products.name), asc(products.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const items = rows.flatMap((row) => {
    const product = toProductSummary(row);
    return product ? [product] : [];
  });

  return { items, total, page, pageCount };
}

export async function findProduct(id: number): Promise<ProductSummary | undefined> {
  const [row] = await db
    .select(productSelection)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.id, id), eq(products.active, true)))
    .limit(1);

  return row ? toProductSummary(row) : undefined;
}
