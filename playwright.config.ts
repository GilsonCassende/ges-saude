import { defineConfig } from '@playwright/test'

process.loadEnvFile('.env')
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 120000,
  expect: { timeout: 10000 },
  reporter: [
    ['list'],
    [
      'json',
      {
        outputFile:
          process.env.PLAYWRIGHT_JSON_FILE ||
          'auditoria/2026-12-02-direccao-artistica/verificacoes/playwright.json',
      },
    ],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: process.env.TEST_BASE_URL || 'http://localhost:3000',
    headless: true,
    launchOptions: {
      executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
      args: ['--disable-dev-shm-usage'],
    },
    trace: 'retain-on-failure',
  },
})
