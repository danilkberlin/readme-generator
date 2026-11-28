import { defineConfig, devices } from '@playwright/test';

const PORT = 4180;
const CI = !!process.env.CI;
/** Set to test a deployed site instead of a local production build, e.g. the GitHub Pages URL. */
const LIVE = process.env.E2E_BASE_URL?.replace(/\/?$/, '/');

/**
 * End-to-end smoke tests against the production build (`vite preview`), or a deployed site.
 * Locally they run in the installed Google Chrome; CI installs Playwright's Chromium.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: LIVE ?? `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    ...(CI ? {} : { channel: 'chrome' }),
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], ...(CI ? {} : { channel: 'chrome' }) } }],
  webServer: LIVE
    ? undefined
    : {
        command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !CI,
        timeout: 120_000,
      },
});
