import type { Availability, CategorySlug } from '@contracts/catalog/catalog.schema';
import { m } from '@/paraglide/messages';

export {
  type Availability,
  type CatalogSearch,
  type CategorySlug,
  categorySlugs,
  type ProductPage,
  type ProductSummary,
} from '@contracts/catalog/catalog.schema';

export const categoryLabel: Record<CategorySlug, () => string> = {
  hardware: m.category_hardware,
  construction: m.category_construction,
  plumbing: m.category_plumbing,
  electrical: m.category_electrical,
};

export const availabilityLabel: Record<Availability, () => string> = {
  available: m.availability_available,
  limited: m.availability_limited,
  on_request: m.availability_on_request,
};

/** Only scarcity is coloured; the normal state stays quiet. */
export const availabilityTone = {
  available: 'mutedForeground',
  limited: 'warning',
  on_request: 'mutedForeground',
} as const satisfies Record<Availability, string>;
