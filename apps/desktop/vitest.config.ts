import { resolve } from 'path'
import { defineConfig } from 'vitest/config'

const alias = {
  '@shared': resolve('src/shared'),
  '@forge/harness': resolve('../../packages/harness/src'),
  '@renderer': resolve('src/renderer/src'),
  '@connectors': resolve('resources/connectors')
}

// One project per process: main code runs in Node, renderer code in a DOM.
export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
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
