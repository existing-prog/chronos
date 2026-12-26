// What a visitor does: configure, share, book, scroll on a phone.
import { test, expect } from '@playwright/test';

test('un lien partagé rouvre la même montre', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./#configurateur');
  await expect(page.locator('#load')).toHaveClass(/done/);
  for (const id of ['m-rose', 'd-ivoire', 's-tabac']) await page.locator(`label[for=${id}]`).click();
  await expect(page.locator('#cfgName')).toContainText('Or rose');
  const name = await page.locator('#cfgName').textContent();
  await page.locator('#cfgShare').click();
  await expect(page.locator('#cfgShare')).toHaveText('Lien copié');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await page.evaluate(() => localStorage.clear());
  await page.goto('about:blank'); await page.goto(link);
  await expect(page.locator('#cfgName')).toHaveText(name);
  await expect(page.locator('#d-ivoire')).toBeChecked();
});

test('un lien trafiqué ouvre la montre par défaut', async ({ page }) => {
  await page.goto('./?montre=__proto__-toString-or-xx');
  await expect(page.locator('#cfgName')).toContainText('Acier');
});

for (const [width, height] of [[1440, 900], [1366, 650], [1280, 720], [390, 844], [390, 664], [375, 667]]) test.describe(() => {
  test.use({ hasTouch: width < 600, isMobile: width < 600, viewport: { width, height } });
  test(`le configurateur tient dans un écran ${width}×${height}`, async ({ page }) => {
    await page.goto('./');
    await page.evaluate(() => scrollTo({ top: document.getElementById('configurateur').offsetTop, behavior: 'instant' }));
    await expect.poll(async () => { const b = await page.locator('.ref-b').boundingBox(); return b.y + b.height; }).toBeLessThanOrEqual(height);
  });
});

test('une montre choisie arrive dans la demande de rendez-vous', async ({ page }) => {
  await page.goto('vantage.html');
  await page.locator('#v-02').getByRole('link', { name: 'La voir en boutique' }).click();
  await expect(page.locator('#f-mod')).toHaveValue('V-02');
});

test('« Avancer le temps » garde sa valeur sur une ligne', async ({ page }) => {
  await page.goto('./');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const h = await page.evaluate(() => { const r = document.getElementById('days'); return [0, 0.5, 9.75, +r.max].map(v => { r.value = v; r.dispatchEvent(new Event('input')); return document.querySelector('label[for=days]').offsetHeight; }); });
    expect(Math.max(...h), `à ${width} px`).toBeLessThan(32);
    expect(new Set(h).size, `à ${width} px`).toBe(1);
  }
});

test.describe('sur téléphone', () => {
  test.use({ viewport: { width: 390, height: 797 }, isMobile: true, hasTouch: true });

  // Chrome on iPhone resizes the page itself when its bars open or close
  for (const path of ['', 'astrum.html', 'histoire.html', 'boutiques.html'])
    test(`les barres du navigateur ne font pas sauter la page (${path || 'accueil'})`, async ({ page }) => {
      await page.addInitScript(() => { window.writes = []; const o = window.scrollTo; window.scrollTo = function (...a) { window.writes.push(a); return o.apply(this, a); }; });
      await page.goto('./' + path);
      if (!path) await expect(page.locator('#load')).toHaveClass(/done/);
      await page.waitForTimeout(800);
      const state = () => page.evaluate(() => [document.documentElement.scrollHeight, scrollY]);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight * 0.6, behavior: 'instant' }));
      await page.waitForTimeout(500);
      const start = await state(); await page.evaluate(() => { window.writes = []; });
      for (const height of [664, 797, 600, 797]) { await page.setViewportSize({ width: 390, height }); await page.waitForTimeout(400); expect(await state(), `à ${height} px de haut`).toEqual(start); }
      expect(await page.evaluate(() => window.writes)).toEqual([]);
    });

  test('le menu s\'ouvre et mène à une page', async ({ page }) => {
    await page.goto('noctis.html');
    await page.locator('#menuBtn').click();
    await expect(page.locator('#menuBtn')).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#nav').getByRole('link', { name: 'Histoire' }).click();
    await expect(page).toHaveURL(/histoire\.html/);
  });
});
