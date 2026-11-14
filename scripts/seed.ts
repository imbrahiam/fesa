/**
 * Loads fictional catalogue data and one demo user per role for development. Safe to run again:
 * it upserts by slug, SKU and email. None of this is real FESA data.
 */
import { readFile } from 'node:fs/promises';
import { AwsClient } from 'aws4fetch';
import { hashPassword } from 'better-auth/crypto';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { accounts, categories, products, users } from '../src/server/db/schema.ts';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env first.');

const db = drizzle({ connection: url, casing: 'snake_case' });

const seedCategories = [
  { slug: 'hardware', name: 'Ferretería' },
  { slug: 'construction', name: 'Construcción' },
  { slug: 'plumbing', name: 'Plomería' },
  { slug: 'electrical', name: 'Electricidad' },
] as const;

type Slug = (typeof seedCategories)[number]['slug'];
type Availability = 'available' | 'limited' | 'on_request';

const seedProducts: ReadonlyArray<[Slug, string, string, string, number, Availability]> = [
  ['hardware', 'FER-0001', 'Martillo de uña 16 oz', 'Mango de fibra de vidrio.', 385, 'available'],
  [
    'hardware',
    'FER-0002',
    'Juego de llaves combinadas 11 piezas',
    'Acero al cromo vanadio, con estuche.',
    520,
    'available',
  ],
  ['hardware', 'FER-0003', 'Cinta métrica 8 m', 'Carcasa con freno.', 295, 'available'],
  ['hardware', 'FER-0004', 'Candado de latón 50 mm', 'Incluye tres llaves.', 410, 'limited'],
  ['hardware', 'FER-0005', 'Llave ajustable 10"', 'Acero al cromo vanadio.', 465, 'available'],
  [
    'hardware',
    'FER-0006',
    'Caja de tornillos drywall 6x1"',
    'Caja de 1,000 unidades.',
    340,
    'available',
  ],
  ['hardware', 'FER-0007', 'Disco de corte 7"', 'Para metal, caja de 25.', 690, 'on_request'],
  [
    'construction',
    'CON-0001',
    'Carretilla reforzada 6 pies³',
    'Rueda neumática.',
    3950,
    'available',
  ],
  [
    'construction',
    'CON-0002',
    'Pala cuadrada mango largo',
    'Hoja de acero templado.',
    615,
    'available',
  ],
  ['construction', 'CON-0003', 'Nivel de aluminio 24"', 'Tres burbujas.', 540, 'available'],
  ['construction', 'CON-0004', 'Llana lisa 11"', 'Mango de madera.', 275, 'limited'],
  [
    'construction',
    'CON-0005',
    'Malla hexagonal 3 x 45 pies',
    'Calibre 19, galvanizada.',
    8900,
    'on_request',
  ],
  [
    'construction',
    'CON-0006',
    'Alambre galvanizado calibre 18',
    'Rollo de 50 lb.',
    2150,
    'available',
  ],
  [
    'plumbing',
    'PLO-0001',
    'Tubo PPR 1/2"',
    'Tramo de 4 m, para agua caliente y fría.',
    198,
    'available',
  ],
  ['plumbing', 'PLO-0002', 'Codo PVC 90° 3/4"', 'Bolsa de 50 unidades.', 325, 'available'],
  [
    'plumbing',
    'PLO-0003',
    'Llave de bola 3/4"',
    'Cuerpo de bronce, palanca de acero.',
    285,
    'available',
  ],
  ['plumbing', 'PLO-0004', 'Cemento PVC 1/4 gal', 'Secado rápido.', 495, 'limited'],
  ['plumbing', 'PLO-0005', 'Teflón 3/4" x 10 m', 'Caja de 100 rollos.', 1250, 'available'],
  [
    'plumbing',
    'PLO-0006',
    'Mezcladora para fregadero',
    'Cuello alto, cromada.',
    1890,
    'on_request',
  ],
  ['electrical', 'ELE-0001', 'Cable THHN 12 AWG', 'Rollo de 100 m.', 4650, 'available'],
  ['electrical', 'ELE-0002', 'Tomacorriente doble 15 A', 'Con placa.', 135, 'available'],
  ['electrical', 'ELE-0003', 'Interruptor sencillo', 'Con placa.', 98, 'available'],
  ['electrical', 'ELE-0004', 'Breaker 1 polo 20 A', 'Tipo enchufable.', 365, 'limited'],
  ['electrical', 'ELE-0005', 'Bombillo LED 9 W', 'Luz blanca, caja de 10.', 590, 'available'],
  ['electrical', 'ELE-0006', 'Tubo conduit EMT 1/2"', 'Tramo de 10 pies.', 245, 'available'],
  ['electrical', 'ELE-0007', 'Cinta aislante 3/4"', 'Paquete de 10 rollos.', 320, 'available'],
];

await db.transaction(async (tx) => {
  const saved = await tx
    .insert(categories)
    .values([...seedCategories])
    .onConflictDoUpdate({ target: categories.slug, set: { name: sql`excluded.name` } })
    .returning({ id: categories.id, slug: categories.slug });
  const idBySlug = new Map(saved.map((category) => [category.slug, category.id]));

  await tx
    .insert(products)
    .values(
      seedProducts.map(([slug, sku, name, description, referencePrice, availability]) => {
        const categoryId = idBySlug.get(slug);
        if (categoryId === undefined) throw new Error(`Unknown category: ${slug}`);
        return {
          categoryId,
          sku,
          name,
          description,
          referencePrice,
          availability,
          imageKey: `products/${sku}.webp`,
        };
      }),
    )
    .onConflictDoUpdate({
      target: products.sku,
      set: {
        name: sql`excluded.name`,
        description: sql`excluded.description`,
        referencePrice: sql`excluded.reference_price`,
        availability: sql`excluded.availability`,
        categoryId: sql`excluded.category_id`,
        imageKey: sql`excluded.image_key`,
      },
    });
});

/**
 * Every product photo in `seed/product-images` goes to the media bucket under the key its row
 * points to, so a fresh machine shows the catalogue with pictures and nobody copies files by hand.
 */
const storage = {
  endpoint: process.env.STORAGE_ENDPOINT,
  bucket: process.env.STORAGE_BUCKET,
  accessKeyId: process.env.STORAGE_ACCESS_KEY,
  secretAccessKey: process.env.STORAGE_SECRET_KEY,
};
if (!storage.endpoint || !storage.bucket || !storage.accessKeyId || !storage.secretAccessKey) {
  throw new Error('STORAGE_* variables are not set. Copy them from .env.example to .env.');
}
const s3 = new AwsClient({
  accessKeyId: storage.accessKeyId,
  secretAccessKey: storage.secretAccessKey,
  service: 's3',
  region: 'us-east-1',
});
const bucketUrl = `${storage.endpoint}/${storage.bucket}`;

const bucket = await s3.fetch(bucketUrl, { method: 'PUT' });
// 409: the bucket is already there from an earlier run.
if (!bucket.ok && bucket.status !== 409) {
  throw new Error(`Could not create bucket ${storage.bucket}: ${bucket.status}`);
}

await Promise.all(
  seedProducts.map(async ([, sku]) => {
    const body = await readFile(new URL(`../seed/product-images/${sku}.webp`, import.meta.url));
    const response = await s3.fetch(`${bucketUrl}/products/${sku}.webp`, {
      method: 'PUT',
      headers: { 'content-type': 'image/webp', 'cache-control': 'public, max-age=31536000' },
      body,
    });
    if (!response.ok) throw new Error(`Could not upload ${sku}.webp: ${response.status}`);
  }),
);

/** Local sign-ins only. The password is public on purpose: it opens nothing outside a laptop. */
const DEMO_PASSWORD = 'fesa-demo-2026';
const seedUsers = [
  { id: 'demo-admin', name: 'Ana Administradora', email: 'admin@fesa.test', role: 'admin' },
  { id: 'demo-sales', name: 'Víctor Ventas', email: 'ventas@fesa.test', role: 'sales' },
  { id: 'demo-customer', name: 'Carla Cliente', email: 'cliente@fesa.test', role: 'customer' },
] as const;

const password = await hashPassword(DEMO_PASSWORD);

await db.transaction(async (tx) => {
  await tx
    .insert(users)
    .values(seedUsers.map((user) => ({ ...user, emailVerified: true })))
    .onConflictDoUpdate({
      target: users.email,
      set: { name: sql`excluded.name`, role: sql`excluded.role` },
    });
  await tx
    .insert(accounts)
    .values(
      seedUsers.map((user) => ({
        id: `${user.id}-credential`,
        userId: user.id,
        accountId: user.id,
        providerId: 'credential',
        password,
      })),
    )
    .onConflictDoUpdate({ target: accounts.id, set: { password: sql`excluded.password` } });
});

console.log(
  `Seeded ${seedCategories.length} categories, ${seedProducts.length} products with photos and ${seedUsers.length} users.`,
);
await db.$client.end();
