import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

export const availability = pgEnum('availability', ['available', 'limited', 'on_request']);

export const categories = pgTable('categories', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: varchar({ length: 60 }).notNull().unique(),
  name: varchar({ length: 100 }).notNull(),
});

export const products = pgTable(
  'products',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sku: varchar({ length: 40 }).notNull().unique(),
    name: varchar({ length: 150 }).notNull(),
    description: text().notNull().default(''),
    categoryId: integer()
      .notNull()
      .references(() => categories.id),
    // Informative only: a price is confirmed by sales staff, never by the catalogue.
    referencePrice: numeric({ precision: 12, scale: 2, mode: 'number' }).notNull(),
    availability: availability().notNull().default('available'),
    active: boolean().notNull().default(true),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('products_category_idx').on(table.categoryId),
    index('products_name_idx').on(table.name),
    check('products_reference_price_positive', sql`${table.referencePrice} >= 0`),
  ],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
}));
