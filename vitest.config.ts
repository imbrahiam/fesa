import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  test: {
    // Database tests (*.db.test.ts) need DATABASE_URL and the other server variables from .env.
    env: loadEnv(mode, process.cwd(), ''),
    include: ['src/**/*.test.{ts,tsx}', 'mobile/src/**/*.test.ts', 'scripts/**/*.test.mjs'],
  },
}));
