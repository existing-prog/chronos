import { defineConfig } from '@playwright/test';

// `npm test` checks the built site. CHROME can point to an installed browser.
const launch = args => ({ launchOptions: { executablePath: process.env.CHROME || undefined, args } });
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4321/chronos/', trace: 'retain-on-failure' },
  webServer: { command: 'node tests/server.js', url: 'http://localhost:4321/chronos/', reuseExistingServer: false },
  projects: [
    { name: 'pages', testIgnore: /watch3d/, use: launch(['--disable-3d-apis']) },
    // no graphics card on the test machine: the 3D is drawn by the processor, slowly
    { name: '3d', testMatch: /watch3d/, timeout: 240_000, use: { viewport: { width: 480, height: 360 }, ...launch(['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']) } }
  ]
});
