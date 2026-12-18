import { defineConfig } from 'electron-vite'
import { renderer } from './renderer.config'

// The real app: the main process (src/main), the bridge to the window (src/preload) and
// the window's contents (src/renderer). `npm run app` opens it, `npm run dist` packages it.
export default defineConfig({
  main: {},
  // A sandboxed window only runs a CommonJS preload.
  preload: { build: { rollupOptions: { output: { format: 'cjs', entryFileNames: '[name].cjs' } } } },
  renderer
})
