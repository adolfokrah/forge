// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'

// Static pages: every page is plain HTML, and only the parts people click (the Forge
// window, download menus, the install page) load React, as islands.
/**
 * Adds client:afterpaint: islands that start after the first paint (src/directives).
 * @type {import('astro').AstroIntegration}
 */
const afterPaint = {
  name: 'after-paint-directive',
  hooks: {
    'astro:config:setup': ({ addClientDirective }) => {
      addClientDirective({ name: 'afterpaint', entrypoint: './src/directives/after-paint.ts' })
    }
  }
}

export default defineConfig({
  integrations: [react(), afterPaint],
  // about.html instead of about/index.html, so /about is served without a redirect.
  // The CSS goes into each page, so the first paint doesn't wait for a separate file.
  build: { format: 'file', inlineStylesheets: 'always' },
  // Links are written without a trailing slash (/about), matching the published addresses.
  trailingSlash: 'never',
  // No developer toolbar in the preview: it sits over the page like part of the site.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // Font files stay files: a font written into the page as text makes every page heavier.
    build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) }
  }
})
