// E2E setup for the Mespaha-Pro React + Vite + TypeScript migration.
// (Phase 1, E2E agent, 2026-12-08; moved in from the staging directory
// ~/workspace/mespaha-react-e2e/ once the scaffold landed.)
//
// Rules behind this setup (rule files 10-testing-and-load, 09-performance,
// 03-frontend §7/§9):
// - Every critical flow runs in Arabic/RTL and English/LTR, mobile + desktop.
// - @axe-core/playwright on every E2E page; zero violations is the gate.
// - No reliance on real network: all external APIs are route-intercepted
//   (the sandbox browser has no external internet).
// - No horizontal overflow at any width >= 320px; touch targets >= 44px.

import { defineConfig, devices } from '@playwright/test';

const PORT = process.env.PREVIEW_PORT ?? '4173';
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Afford the mocked APIs a little slack on slow CI runners.
    actionTimeout: 10_000,
  },

  webServer: {
    command: 'npm run preview',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },

  projects: [
    {
      name: 'desktop-ar',
      use: { ...devices['Desktop Chrome'], locale: 'ar-EG', timezoneId: 'Africa/Cairo' },
    },
    {
      name: 'desktop-en',
      use: { ...devices['Desktop Chrome'], locale: 'en-US', timezoneId: 'Africa/Cairo' },
    },
    {
      name: 'mobile-ar',
      use: { ...devices['Pixel 7'], locale: 'ar-EG', timezoneId: 'Africa/Cairo' },
    },
    {
      name: 'mobile-en',
      use: { ...devices['Pixel 7'], locale: 'en-US', timezoneId: 'Africa/Cairo' },
    },
  ],
});
