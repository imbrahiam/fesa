/**
 * Loads fictional catalogue data for development. Safe to run again: it upserts by slug and SKU.
 * None of this is real FESA data.
 */
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { categories, products } from '../src/server/db/schema.ts';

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
    'Juego de destornilladores 6 piezas',
    'Punta imantada.',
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
  ['hardware', 'FER-0007', 'Disco de corte 4 1/2"', 'Para metal, caja de 25.', 690, 'on_request'],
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
  ['construction', 'CON-0005', 'Malla electrosoldada 6x6', 'Rollo de 30 m.', 8900, 'on_request'],
  ['construction', 'CON-0006', 'Alambre dulce calibre 18', 'Rollo de 50 lb.', 2150, 'available'],
  ['plumbing', 'PLO-0001', 'Tubo PVC 1/2" SCH 40', 'Tramo de 19 pies.', 198, 'available'],
  ['plumbing', 'PLO-0002', 'Codo PVC 90° 1/2"', 'Bolsa de 50 unidades.', 325, 'available'],
  ['plumbing', 'PLO-0003', 'Llave de paso 1/2"', 'Cuerpo de bronce.', 285, 'available'],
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
        return { categoryId, sku, name, description, referencePrice, availability };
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
      },
    });
});

console.log(`Seeded ${seedCategories.length} categories and ${seedProducts.length} products.`);
await db.$client.end();
