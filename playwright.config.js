import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://localhost:4173/mon-petit-explorateur/',
    ...devices['Pixel 7'],
    // Permet d'utiliser un Chromium déjà installé (variable facultative).
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/mon-petit-explorateur/',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
