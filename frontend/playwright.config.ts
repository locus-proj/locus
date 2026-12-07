import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4400';

export default defineConfig({
  testDir: './test/e2e',
  timeout: 60_000,
  workers: 2,
  use: {
    baseURL,
    browserName: 'chromium',
    locale: 'pt-BR',
    timezoneId: 'America/Recife',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: 'npm start -- --host 127.0.0.1 --port 4400',
    url: baseURL,
    timeout: 120_000,
  },
});
