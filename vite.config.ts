/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Long-lived chunks: libraries change rarely, so browsers keep them cached across releases. */
const CHUNKS: { name: string; test: RegExp }[] = [
  { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
  { name: 'markdown', test: /node_modules[\\/](marked|dompurify|github-markdown-css)[\\/]/ },
  { name: 'generator', test: /[\\/]src[\\/]core[\\/]/ },
  { name: 'shell', test: /[\\/]src[\\/](state|ui[\\/](icons|fx|common))[\\/]/ },
];

/**
 * Content-Security-Policy for the static build (GitHub Pages cannot send headers, so it is a meta tag).
 * Scripts only from this origin; images and API calls over https because the README preview shows
 * third-party badges and the Custom API, feeds and CORS proxy can be any https host.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests',
].join('; ');

function securityHeaders(): Plugin {
  return {
    name: 'security-meta',
    // The dev server injects inline scripts for hot reload, so only production builds get the policy.
    apply: 'build',
    // Right after <meta charset>, before any script or stylesheet the policy must cover.
    transformIndexHtml: (html) =>
      html.replace(
        /<meta charset="UTF-8" \/>/i,
        (charset) => `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="no-referrer" />`,
      ),
  };
}

export default defineConfig({
  plugins: [react(), securityHeaders()],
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
