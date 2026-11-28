import { expect, type Page, test } from '@playwright/test';

/**
 * Smoke tests in a real browser: every area loads from the production build without errors,
 * nothing overflows sideways, the top bar stays on one line, and the main flows work.
 * External requests are blocked so the run is hermetic. Paths are relative (`./#/…`) so the same
 * tests work on a sub-path such as GitHub Pages (`E2E_BASE_URL=https://<user>.github.io/<repo>/`).
 */

const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page, baseURL }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on('pageerror', (e) => list.push(e.message));
  page.on('console', (m) => {
    // Blocked third-party images are expected; anything else is a bug.
    if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|ERR_BLOCKED/.test(m.text())) list.push(m.text());
  });
  await page.route((url) => !url.href.startsWith(baseURL!), (route) => route.abort('blockedbyclient'));
});

test.afterEach(async ({ page }) => {
  expect(errors.get(page), 'console errors').toEqual([]);
});

async function noSidewaysScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll, 'page is wider than the viewport').toBeLessThanOrEqual(client);
}

for (const width of [390, 1280, 1440]) {
  test(`start page, editor and docs fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./#/');
    await expect(page.getByRole('heading', { level: 1, name: /Your GitHub profile/ })).toBeVisible();
    await noSidewaysScroll(page);

    await page.goto('./#/editor');
    await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
    await noSidewaysScroll(page);

    await page.goto('./#/docs/publishing');
    await expect(page.getByRole('heading', { level: 1, name: 'Publishing and nightly updates' })).toBeVisible();
    await noSidewaysScroll(page);
  });
}

test('the start page does not download the editor', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
  await page.goto('./#/');
  await expect(page.getByRole('heading', { level: 1, name: /Your GitHub profile/ })).toBeVisible();
  expect(scripts.some((u) => /\/App-[\w-]+\.js$/.test(u))).toBe(false);
  expect(scripts.some((u) => /\/Landing-[\w-]+\.js$/.test(u))).toBe(true);
});

for (const width of [1280, 1440]) {
  test(`editor top bar stays on one line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./#/editor');
    const bar = page.locator('.topbar');
    await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
    const tops = await bar.evaluate((el) =>
      [...el.children].filter((c) => getComputedStyle(c).position !== 'absolute' && c.getBoundingClientRect().height > 0).map((c) => Math.round(c.getBoundingClientRect().top)),
    );
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(16);
    const barBox = (await bar.boundingBox())!;
    const exportBox = (await page.getByRole('button', { name: 'Export' }).boundingBox())!;
    expect(exportBox.y + exportBox.height).toBeLessThanOrEqual(barBox.y + barBox.height);
  });
}

test('add a divider and pick its style from rendered previews', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./#/editor');
  await page.locator('.library-item', { hasText: 'Divider' }).click();
  await page.locator('.block-item', { hasText: 'Divider' }).click();

  const group = page.getByRole('radiogroup', { name: 'Style' });
  await expect(group).toBeVisible();
  const stripes = group.getByRole('radio', { name: 'Style: Retro stripes' });
  // The preview is a real rendered SVG.
  await expect.poll(() => stripes.locator('img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await stripes.click();
  await expect(stripes).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: 'Style: Sparkles' })).toHaveAttribute('aria-checked', 'true');
});

test('docs search jumps to a heading below the sticky navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./#/docs');
  await page.getByRole('textbox', { name: 'Search the docs' }).fill('passphrase');
  await page.getByRole('link', { name: /How tokens are stored/ }).click();
  await expect(page).toHaveURL(/#\/docs\/live-data\/how-tokens-are-stored$/);
  const heading = page.locator('#how-tokens-are-stored');
  await expect(heading).toBeInViewport();
  const nav = (await page.locator('.land-nav').boundingBox())!;
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(nav.y + nav.height);
});

test('the content security policy blocks injected scripts', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (m) => /Content Security Policy/i.test(m.text()) && violations.push(m.text()));
  await page.goto('./#/editor');
  await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
  const executed = await page.evaluate(() => {
    const w = window as unknown as { __injected?: boolean };
    const s = document.createElement('script');
    s.textContent = 'window.__injected = true';
    document.head.append(s);
    return w.__injected === true;
  });
  expect(executed).toBe(false);
  // The app itself ran without tripping the policy; only the injected script did.
  expect(violations.length).toBe(1);
  errors.get(page)!.length = 0;
});
