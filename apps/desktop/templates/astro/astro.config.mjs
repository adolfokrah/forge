// A plain website: pages are built to HTML ahead of time (output: 'static'), so it
// publishes on Forge hosting as-is and loads fast. Tailwind runs through Vite.
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  output: 'static',
  vite: { plugins: [tailwindcss()] }
})
