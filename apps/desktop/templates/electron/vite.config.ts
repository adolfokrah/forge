import { resolve } from 'path'
import { defineConfig } from 'vite'
import { renderer } from './renderer.config'

// The window's contents in a browser, for Forge's preview. Electron's own features
// (window.api, from the preload) aren't there: the app checks before using them.
export default defineConfig({ ...renderer, root: resolve('src/renderer') })
