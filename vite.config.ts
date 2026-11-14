import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  plugins: [
    paraglideVitePlugin({
      project: './project.inlang',
      outdir: './src/paraglide',
      // English-only URLs: the locale never appears in a path.
      strategy: ['cookie', 'baseLocale'],
    }),
    tailwindcss(),
    tanstackStart({
      importProtection: {
        // Nothing under src/server may reach the browser bundle; the build fails if it does.
        client: { files: ['**/*.server.*', '**/src/server/**'] },
      },
    }),
    nitro(),
    viteReact(),
  ],
});
