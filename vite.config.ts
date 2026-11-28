/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** Long-lived chunks: libraries change rarely, so browsers keep them cached across releases. */
const CHUNKS: { name: string; test: RegExp }[] = [
  { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
  { name: 'markdown', test: /node_modules[\\/](marked|dompurify|github-markdown-css)[\\/]/ },
  { name: 'generator', test: /[\\/]src[\\/]core[\\/]/ },
  { name: 'shell', test: /[\\/]src[\\/](state|ui[\\/](icons|fx|common))[\\/]/ },
];

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: CHUNKS.map(({ name, test }) => ({ name, test })),
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    testTimeout: 20000,
  },
});
