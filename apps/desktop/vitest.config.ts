import { resolve } from 'path'
import { defineConfig } from 'vitest/config'

const alias = {
  '@shared': resolve('src/shared'),
  '@forge/harness': resolve('../../packages/harness/src'),
  '@renderer': resolve('src/renderer/src'),
  '@connectors': resolve('resources/connectors')
}

// electron-vite turns `import x from './file?asset'` into the file's path; tests do the same,
// so modules that read their own resources (agent instructions, say) load in tests.
const assetPaths = {
  name: 'asset-paths',
  load(id: string): string | null {
    return id.endsWith('?asset') ? `export default ${JSON.stringify(id.slice(0, -6))}` : null
  }
}

// One project per process: main code runs in Node, renderer code in a DOM.
export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        plugins: [assetPaths],
        test: {
          name: 'main',
          include: [
            'src/main/**/*.test.ts',
            'src/shared/**/*.test.ts',
            '../../packages/harness/src/**/*.test.ts',
            'motion-editor/**/*.test.ts'
          ],
          environment: 'node'
        }
      },
      {
        resolve: { alias },
        test: {
          name: 'renderer',
          include: ['src/renderer/**/*.test.{ts,tsx}'],
          environment: 'jsdom'
        }
      }
    ]
  }
})
