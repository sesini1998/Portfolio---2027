import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,          // four Chromium instances starve this machine and time out
  reporter: 'list',
  use: { trace: 'off' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
