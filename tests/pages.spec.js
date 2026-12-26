import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['', 'noctis.html', 'astrum.html', 'vantage.html', 'heritage.html', 'histoire.html', 'boutiques.html'];
const still = { reducedMotion: 'reduce' };

for (const path of [...PAGES, 'une/adresse/inconnue']) test.describe(path || 'accueil', () => {
  test.use({ contextOptions: still });

  test('se charge sans erreur, avec un titre et un seul h1', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400 && !r.url().includes('inconnue')) errors.push(r.status() + ' ' + r.url()); });
    const res = await page.goto(path);
    expect(res.status()).toBe(path.includes('inconnue') ? 404 : 200);
    await expect(page).toHaveTitle(/CHRONOS/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    if (!path.includes('inconnue')) expect((await page.locator('meta[name=description]').getAttribute('content')).length).toBeGreaterThan(50);
    expect(errors).toEqual([]);
  });

  test('ne déborde jamais en largeur', async ({ page }) => {
    await page.goto(path);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `à ${width} px`).toBeLessThanOrEqual(width);
    }
  });

  test('n\'a que des liens qui mènent quelque part', async ({ page, request }) => {
    await page.goto(path);
    const urls = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href], img[src]')].map(e => e.href || e.src))].filter(u => u.startsWith(location.origin)));
    expect(urls.length).toBeGreaterThan(5);
    for (const u of urls) {
      const [file, id] = u.split('#');
      if (file === page.url().split('#')[0]) { if (id) expect(await page.locator(`[id="${id}"]`).count(), u).toBe(1); continue; }
      const res = await request.get(file);
      expect(res.status(), u).toBe(200);
      if (id) expect(await res.text(), u).toContain(`id="${id}"`);
    }
  });

  test('respecte les règles d\'accessibilité WCAG AA', async ({ page }) => {
    await page.goto(path);
    if (!path) await expect(page.locator('#load')).toHaveClass(/done/);
    await page.waitForTimeout(1500);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map(v => `${v.id} : ${v.nodes.slice(0, 4).map(n => n.target + ' ' + (n.any[0]?.message || '')).join(' | ')}`)).toEqual([]);
  });
});

test('les collections se lisent sans JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('http://localhost:4321/chronos/');
  await expect(page.locator('.fam-it')).toHaveCount(4);
  await page.goto('http://localhost:4321/chronos/vantage.html');
  await expect(page.locator('.mo')).toHaveCount(3);
  await expect(page.locator('#v-02 .spec')).toContainText('CH-3300 F');
});
