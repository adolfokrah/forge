import { defineConfig } from '@playwright/test'

// End-to-end tests: Playwright opens the real app (built into out-test/, so tests can run
// while `npm run app` is open) and clicks through it like a person.
export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  workers: 1,
  reporter: 'list'
})
