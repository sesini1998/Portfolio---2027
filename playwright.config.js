import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,          // four Chromium instances starve this machine and time out
  reporter: 'list',
  // the design animates forever (bobbing tiles, .4s theme fades); without this
  // a click waits for stability that never comes and colour reads race the fade
  use: { trace: 'off', reducedMotion: 'reduce' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
