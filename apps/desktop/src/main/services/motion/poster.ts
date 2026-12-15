import { readdir, readFile, rm, stat } from 'fs/promises'
import { join } from 'path'
import { run } from '../../lib/process'
import { ensureMotionRuntime } from './runtime'
import { motionToolEnv } from './tools'
import { MOTION_CLI, videoDir } from './paths'

// A still of a video for its card in the chat: one frame from the middle, made with the
// video tool and kept until the video changes.

const POSTER_DIR = join('.hyperframes', 'forge-poster')

async function newestPng(dir: string): Promise<string | null> {
  const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => f.endsWith('.png'))
  return files.length ? join(dir, files.sort().at(-1)!) : null
}

/** The video's still as a data URL (made the first time, and again after the video changes). */
export async function videoPoster(projectPath: string, id: string): Promise<string | null> {
  const dir = videoDir(projectPath, id)
  const out = join(dir, POSTER_DIR)
  const index = await stat(join(dir, 'index.html')).catch(() => null)
  if (!index) return null
  let png = await newestPng(out)
  const fresh = png && (await stat(png)).mtimeMs >= index.mtimeMs
  if (!fresh) {
    await ensureMotionRuntime()
    await rm(out, { recursive: true, force: true })
    const res = await run(
      MOTION_CLI,
      ['snapshot', '--frames', '1', '--no-end', '--output', POSTER_DIR],
      { cwd: dir, env: await motionToolEnv(), timeoutMs: 120_000 }
    )
    if (res.code !== 0) return null
    png = await newestPng(out)
  }
  if (!png) return null
  return `data:image/png;base64,${(await readFile(png)).toString('base64')}`
}
