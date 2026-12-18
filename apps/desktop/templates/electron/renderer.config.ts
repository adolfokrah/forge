import { resolve } from 'path'
import type { UserConfig } from 'vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The app's window contents (src/renderer): shared by the preview (vite.config.ts, in a
// browser) and the real app (electron.vite.config.ts, in Electron's window).
export const renderer: UserConfig = {
  root: resolve('src/renderer'),
  resolve: { alias: { '@': resolve('src/renderer/src') } },
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routesDirectory: resolve('src/renderer/src/routes'),
      generatedRouteTree: resolve('src/renderer/src/routeTree.gen.ts')
    }),
    tailwindcss(),
    viteReact()
  ]
}
