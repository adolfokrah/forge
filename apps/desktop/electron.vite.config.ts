import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// macOS dev: start Electron as its own app, so it can ask for the microphone
// (scripts/dev-electron-mac.mjs). Packaged builds and other systems are unaffected.
if (process.platform === 'darwin' && process.argv.includes('dev') && !process.env.ELECTRON_EXEC_PATH)
  process.env.ELECTRON_EXEC_PATH = resolve('scripts/dev-electron-mac.mjs')

// @forge/harness is the harness standard (packages/harness), bundled from source.
const shared = {
  '@shared': resolve('src/shared'),
  '@forge/harness': resolve('../../packages/harness/src')
}

export default defineConfig({
  main: {
    resolve: { alias: shared },
    build: {
      rollupOptions: {
        input: {
          index: resolve('src/main/index.ts'),
          // Voice typing's speech engine runs in its own utility process.
          'voice-worker': resolve('src/main/services/voice/worker.ts')
        }
      }
    }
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
