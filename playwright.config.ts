import { defineConfig, devices } from '@playwright/test';

// The tests run against the production build, served with the production security headers. With E2E_BASE_URL
// they run against a published copy instead (one built without a site key).
const published = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list']],
  use: {
    baseURL: published ?? 'http://localhost:4173',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: published ? undefined : {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 180_000,
    // The suite tests the page as it is with no configuration, whatever a developer keeps in .env.local.
    env: { VITE_TENSORPASS_SITE_KEY: '', VITE_SUPPORT_WHATSAPP: '' },
  },
});
