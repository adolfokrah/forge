import { realpathSync } from 'fs'
import { createRequire } from 'module'
import { dirname, join, resolve } from 'path'
import { defineConfig, normalizePath, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { applyBrandSwaps, unappliedSwapFiles } from './brand-swaps'

// Builds the Forge Motion editor into resources/motion-editor. Forge puts it in place of the
// video tool's own editor page (services/motion/editor-bundle.ts), so the tool's preview
// server serves Forge's editor with all of its routes. `pnpm motion:editor` runs this.

const require = createRequire(import.meta.url)
// The real folder (pnpm links packages), so the source's own imports resolve.
const studioSrc = join(
  dirname(realpathSync(require.resolve('@hyperframes/studio/package.json'))),
  'src'
)
// Vite names files with forward slashes on every system; on Windows the folder above has
// backslashes, so without this no swap was ever applied there.
const studioSrcId = normalizePath(studioSrc)

function forgeBrand(): Plugin {
  // Every swapped file must pass through here: one that didn't would ship the other
  // brand's header, Export and Share, so the build stops instead.
  const swapped = new Set<string>()
  return {
    name: 'forge-brand',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0]
      if (!file.startsWith(studioSrcId)) return null
      const out = applyBrandSwaps(file, code)
      if (out === code) return null
      swapped.add(file.slice(studioSrcId.length + 1))
      return { code: out, map: null }
    },
    buildEnd(error) {
      if (error) return
      const missed = unappliedSwapFiles(swapped)
      if (missed.length) this.error(`Forge's changes didn't reach: ${missed.join(', ')}`)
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
