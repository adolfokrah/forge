import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

// The server code runs in Cloudflare's own runtime, in the preview and when published.
// No debugger port: a fixed one (9232) blocks a second preview from starting if an old one is still running.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [cloudflare({ viteEnvironment: { name: 'ssr' }, inspectorPort: false }), tailwindcss(), tanstackStart(), viteReact()]
})
