import { defineConfig } from '@playwright/test'

// The reskin check: screenshots each design frame next to the same screen in the
// built app (tests/reskin). Build first, then `pnpm reskin:compare`.
export default defineConfig({
  testDir: './tests/reskin',
  timeout: 120_000,
  workers: 1
})
