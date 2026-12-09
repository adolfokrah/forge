import { defineConfig } from '@playwright/test'

// Runs against the built app in out/. Build first: `pnpm build`.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  use: { trace: 'retain-on-failure' }
})
