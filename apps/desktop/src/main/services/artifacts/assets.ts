import { readProjectDir } from '../files/safe-write'
import { FRAMES_DIR } from './paths'

// Images frames can use.

const MEDIA = /\.(png|jpe?g|webp|avif|gif|svg|mp4|webm)$/i

/**
 * The project's own images and videos (its public folder) and the ones saved for frames
 * (.forge/artifacts/frames/assets), with the address the board loads each from.
 */
export async function listAssets(
  dir: string
): Promise<{ path: string; url: string; frames: boolean }[]> {
  const out: { path: string; url: string; frames: boolean }[] = []
  const walk = async (rel: string, depth: number): Promise<void> => {
    if (out.length >= 200 || depth > 3) return
    for (const e of await readProjectDir(dir, rel).catch(() => [])) {
      if (e.name.startsWith('.')) continue
      const child = `${rel}/${e.name}`
      if (e.isDirectory()) await walk(child, depth + 1)
      else if (e.isFile() && MEDIA.test(e.name)) {
        const site = child.slice('public/'.length)
        out.push({
          path: child,
          url: `__site/${site.split('/').map(encodeURIComponent).join('/')}`,
          frames: false
        })
      }
      if (out.length >= 200) return
    }
  }
  for (const e of await readProjectDir(dir, `${FRAMES_DIR}/assets`).catch(() => []))
    if (e.isFile() && MEDIA.test(e.name))
      out.push({
        path: `${FRAMES_DIR}/assets/${e.name}`,
        url: `assets/${encodeURIComponent(e.name)}`,
        frames: true
      })
  await walk('public', 0)
  return out
}
