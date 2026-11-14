import { m } from '@/paraglide/messages';
import type { Availability, CategorySlug } from './catalog.schema';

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
