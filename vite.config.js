import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { siteTemplate } from './build/site-template.js';

export default defineConfig({
  plugins: [siteTemplate()],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacy: resolve(import.meta.dirname, 'privacidad/index.html'),
        terms: resolve(import.meta.dirname, 'terminos/index.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
  test: {
    include: ['tests/**/*.test.js'],
  },
});
