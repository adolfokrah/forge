import { realpathSync } from 'fs'
import { createRequire } from 'module'
import { dirname, join, resolve } from 'path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { applyBrandSwaps } from './brand-swaps'

// Builds the Forge Motion editor into resources/motion-editor. Forge puts it in place of the
// video tool's own editor page (services/motion/editor-bundle.ts), so the tool's preview
// server serves Forge's editor with all of its routes. `pnpm motion:editor` runs this.

const require = createRequire(import.meta.url)
// The real folder (pnpm links packages), so the source's own imports resolve.
const studioSrc = join(
  dirname(realpathSync(require.resolve('@hyperframes/studio/package.json'))),
  'src'
)

function forgeBrand(): Plugin {
  return {
    name: 'forge-brand',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0]
      if (!file.startsWith(studioSrc)) return null
      const out = applyBrandSwaps(file, code)
      return out === code ? null : { code: out, map: null }
    }
  }
}

export default defineConfig({
  root: __dirname,
  base: '/',
  plugins: [forgeBrand(), react(), tailwindcss()],
  resolve: { alias: { '@studio-src': studioSrc } },
  build: {
    outDir: resolve(__dirname, '../resources/motion-editor'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 20_000
  }
})
