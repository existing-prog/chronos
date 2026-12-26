import { test, expect } from '@playwright/test';

test('la montre 3D s\'affiche, et revient après la perte de la carte graphique', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...a) { const c = get.call(this, type, ...a); if (this.id === 'gl') window.gl = c; return c; };
  });
  await page.goto('./?perf');
  await expect(page.locator('#load')).toHaveClass(/done/, { timeout: 120_000 });
  await expect(page.locator('html')).not.toHaveClass(/no3d/);
  // how bright the middle of the watch is, read from a picture of the canvas
  const light = () => page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => {
    const c = document.createElement('canvas'), s = document.getElementById('gl'); c.width = c.height = 64;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++; ok(n);
  }))));
  const drawn = async () => Math.max(await light(), await light(), await light());
  await expect.poll(drawn, { timeout: 90_000 }).toBeGreaterThan(60);

  await page.evaluate(() => { window.ext = window.gl.getExtension('WEBGL_lose_context'); window.ext.loseContext(); });
  await expect(page.locator('html')).toHaveClass(/no3d/);
  await expect(page.locator('#poster')).toBeVisible();
  await page.evaluate(() => window.ext.restoreContext());
  await expect(page.locator('html')).not.toHaveClass(/no3d/, { timeout: 60_000 });
  await expect.poll(drawn, { timeout: 90_000 }).toBeGreaterThan(60);
  expect(errors).toEqual([]);
});
