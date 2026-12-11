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
  uniqueIndex,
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
    /** Object key in the media bucket, for example `products/FER-0001.webp`. Never a full URL. */
    imageKey: text(),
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

export const customers = pgTable(
  'customers',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    businessName: varchar({ length: 150 }).notNull(),
    taxId: varchar({ length: 11 }).notNull().unique(),
    phone: varchar({ length: 20 }),
    address: text(),
    city: varchar({ length: 80 }),
    active: boolean().notNull().default(true),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('customers_tax_id_digits_check', sql`${table.taxId} ~ '^([0-9]{9}|[0-9]{11})$'`),
  ],
);

/**
 * Identity tables. Their shape is the contract of Better Auth (`src/server/auth/auth.ts`): rename
 * or drop a column only together with that configuration.
 */
export const userRole = pgEnum('user_role', ['customer', 'sales', 'admin']);

export const users = pgTable(
  'users',
  {
    id: text().primaryKey(),
    name: varchar({ length: 120 }).notNull(),
    email: varchar({ length: 254 }).notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    role: userRole().notNull().default('customer'),
    customerId: integer().references(() => customers.id),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index('users_customer_idx').on(table.customerId)],
);

export const sessions = pgTable(
  'sessions',
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text().notNull().unique(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index('sessions_user_idx').on(table.userId)],
);

/** One row per way of signing in. With a password, `providerId` is `credential`. */
export const accounts = pgTable(
  'accounts',
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accountId: text().notNull(),
    providerId: text().notNull(),
    password: text(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('accounts_user_idx').on(table.userId),
    uniqueIndex('accounts_provider_account_idx').on(table.providerId, table.accountId),
  ],
);

export const verifications = pgTable(
  'verifications',
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index('verifications_identifier_idx').on(table.identifier)],
);

export const requestType = pgEnum('request_type', ['quote', 'order']);

export const requestStatus = pgEnum('request_status', [
  'pending',
  'in_review',
  'quoted',
  'confirmed',
  'dispatched',
  'delivered',
  'cancelled',
]);

export const requests = pgTable(
  'requests',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    reference: varchar({ length: 20 }).notNull().unique(),
    customerId: integer()
      .notNull()
      .references(() => customers.id),
    createdBy: text()
      .notNull()
      .references(() => users.id),
    type: requestType().notNull(),
    status: requestStatus().notNull().default('pending'),
    comment: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('requests_customer_idx').on(table.customerId),
    index('requests_status_idx').on(table.status),
    check('requests_comment_length_check', sql`char_length(${table.comment}) <= 500`),
  ],
);

export const requestItems = pgTable(
  'request_items',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    requestId: integer()
      .notNull()
      .references(() => requests.id, { onDelete: 'cascade' }),
    productId: integer()
      .notNull()
      .references(() => products.id),
    productName: varchar({ length: 150 }).notNull(),
    referencePrice: numeric({ precision: 12, scale: 2, mode: 'number' }).notNull(),
    quantity: integer().notNull(),
  },
  (table) => [
    uniqueIndex('request_items_request_product_idx').on(table.requestId, table.productId),
    check(
      'request_items_quantity_range_check',
      sql`${table.quantity} > 0 AND ${table.quantity} <= 100000`,
    ),
    check('request_items_reference_price_positive', sql`${table.referencePrice} >= 0`),
  ],
);

/** Append-only audit log of request status changes. Never update or delete rows here. */
export const requestStatusHistory = pgTable(
  'request_status_history',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    requestId: integer()
      .notNull()
      .references(() => requests.id),
    fromStatus: requestStatus(),
    toStatus: requestStatus().notNull(),
    changedBy: text()
      .notNull()
      .references(() => users.id),
    note: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('request_status_history_request_idx').on(table.requestId),
    check('request_status_history_note_length_check', sql`char_length(${table.note}) <= 500`),
  ],
);

export const pushPlatform = pgEnum('push_platform', ['android', 'ios']);

export const pushTokens = pgTable(
  'push_tokens',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: text().notNull().unique(),
    platform: pushPlatform().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('push_tokens_user_idx').on(table.userId)],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  requestItems: many(requestItems),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  users: many(users),
  requests: many(requests),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  customer: one(customers, { fields: [users.customerId], references: [customers.id] }),
  requests: many(requests),
  statusChanges: many(requestStatusHistory),
  pushTokens: many(pushTokens),
}));

export const requestsRelations = relations(requests, ({ one, many }) => ({
  customer: one(customers, { fields: [requests.customerId], references: [customers.id] }),
  creator: one(users, { fields: [requests.createdBy], references: [users.id] }),
  items: many(requestItems),
  statusHistory: many(requestStatusHistory),
}));

export const requestItemsRelations = relations(requestItems, ({ one }) => ({
  request: one(requests, { fields: [requestItems.requestId], references: [requests.id] }),
  product: one(products, { fields: [requestItems.productId], references: [products.id] }),
}));

export const requestStatusHistoryRelations = relations(requestStatusHistory, ({ one }) => ({
  request: one(requests, { fields: [requestStatusHistory.requestId], references: [requests.id] }),
  author: one(users, { fields: [requestStatusHistory.changedBy], references: [users.id] }),
}));

export const pushTokensRelations = relations(pushTokens, ({ one }) => ({
  user: one(users, { fields: [pushTokens.userId], references: [users.id] }),
}));
