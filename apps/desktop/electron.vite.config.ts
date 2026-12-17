import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// @forge/harness is the harness standard (packages/harness), bundled from source.
const shared = {
  '@shared': resolve('src/shared'),
  '@forge/harness': resolve('../../packages/harness/src')
}

export default defineConfig({
  main: {
    resolve: { alias: shared }
  },
  preload: {
    resolve: { alias: shared }
  },
  renderer: {
    resolve: {
      alias: {
        ...shared,
        '@renderer': resolve('src/renderer/src'),
        // Connector manifests and icons, for the welcome tour's demo.
        '@connectors': resolve('resources/connectors')
      }
    },
    plugins: [react(), tailwindcss()]
  }
})
