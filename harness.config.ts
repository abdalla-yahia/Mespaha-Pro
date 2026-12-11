// Throwaway config for the harness self-test only — no webServer,
// no baseURL. Used to validate the Phase 1 setup before the app exists:
//   npx playwright test --config tests/e2e/harness.config.ts tests/e2e/harness-smoke.spec.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  projects: [{ name: 'harness', use: { ...devices['Desktop Chrome'], locale: 'ar-EG' } }],
});
