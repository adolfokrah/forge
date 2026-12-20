// Turns every JPEG and PNG in public/ (and the Design board's frame assets) into WebP
// (pnpm images). Photos are capped at the width the site needs; graphics keep their size
// and are saved losslessly. Point the code at the .webp file, then delete the original.
// The favicon and the iPhone home-screen icon stay PNG: browsers and iOS expect PNG there.
import { readdir, stat } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'
import sharp from 'sharp'

/** Kept as PNG on purpose. */
const KEEP = new Set(['public/favicon.png', 'public/apple-touch-icon.png'])
/** The widest a photo in these folders needs to be (twice its largest display). */
const MAX_WIDTH = { 'public/showcase': 1000, 'public/app-mock': 1400, 'public/about': 1000 }

async function* images(dir) {
  for (const name of await readdir(dir).catch(() => [])) {
    const path = join(dir, name)
    if ((await stat(path)).isDirectory()) yield* images(path)
    else if (/\.(jpe?g|png)$/i.test(name) && !KEEP.has(path)) yield path
  }
}

for (const root of ['public', '.forge/artifacts/frames/assets']) {
  for await (const path of images(root)) {
    const folder = relative('.', join(path, '..'))
    const png = extname(path).toLowerCase() === '.png'
    const out = path.replace(/\.(jpe?g|png)$/i, '.webp')
    const info = await sharp(path)
      .resize({ width: MAX_WIDTH[folder] ?? 4000, withoutEnlargement: true })
      .webp(png ? { lossless: true, effort: 6 } : { quality: 74, effort: 6 })
      .toFile(out)
    console.log(`${out}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}K`)
  }
}
