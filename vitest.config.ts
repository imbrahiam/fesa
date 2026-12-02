import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ['src/**/*.test.{ts,tsx}', 'mobile/src/**/*.test.ts', 'scripts/**/*.test.mjs'] },
});
