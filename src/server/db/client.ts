import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { env } from '../env';
import { logger } from '../logger';
import * as schema from './schema';

const pool = new Pool({ connectionString: env.DATABASE_URL, max: 10 });

pool.on('error', (error) => {
  logger.error({ err: error }, 'idle database client failed');
});

export const db = drizzle({ client: pool, schema, casing: 'snake_case' });
