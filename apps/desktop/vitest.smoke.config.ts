import { resolve } from 'path'
import { defineConfig } from 'vitest/config'

// The pinned-agents smoke check (src/main/services/agents/agents.smoke.ts): downloads
// Claude Code, Codex and Gemini, so it isn't part of `pnpm test`.
export default defineConfig({
  resolve: {
    alias: {
      '@shared': resolve('src/shared'),
      '@forge/harness': resolve('../../packages/harness/src'),
      '@renderer': resolve('src/renderer/src')
    }
  },
  test: {
    include: ['src/main/**/*.smoke.ts'],
    environment: 'node',
    testTimeout: 600_000,
    hookTimeout: 60_000
  }
})
