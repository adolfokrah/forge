// Makes a WebP copy of each site photo next to its JPEG (pnpm images). The site loads the
// WebP; the JPEG stays for the Design board's frames, which point at it.
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

/** Folders in public/ and the widest each photo there needs to be (2x its largest display). */
const FOLDERS = { showcase: 1000, 'app-mock': 1400, about: 1000 }

for (const [folder, maxWidth] of Object.entries(FOLDERS)) {
  const dir = join('public', folder)
  for (const name of await readdir(dir)) {
    if (!name.endsWith('.jpg')) continue
    const out = join(dir, name.replace(/\.jpg$/, '.webp'))
    const info = await sharp(join(dir, name))
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 74, effort: 6 })
      .toFile(out)
    console.log(`${out}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}K`)
  }
}
